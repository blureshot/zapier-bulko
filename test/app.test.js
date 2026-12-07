'use strict';
const assert = require('assert');
const nockMod = require('nock');
const nock = nockMod.default || nockMod;
const zapier = require('zapier-platform-core');
const App = require('../index');
const appTester = zapier.createAppTester(App);
zapier.tools.env.inject();

const bundle = (inputData = {}) => ({ authData: { api_key: 'bulko_live_test' }, inputData });
const api = () => nock('https://bulko.io/api/v1', { reqheaders: { authorization: 'Bearer bulko_live_test' } });

describe('Bulko app', () => {
  afterEach(() => nock.cleanAll());

  it('auth test calls account/balance', async () => {
    api().get('/account/balance').reply(200, { success: true, balance: { email_credits: 10, ai_credits: 0, unlimited: false, total_emails_sent: 3 } });
    const r = await appTester(App.authentication.test, bundle());
    assert.strictEqual(r.balance.email_credits, 10);
  });

  it('401 becomes an expired-auth error', async () => {
    api().get('/account/balance').reply(401, { success: false, error: { code: 'unauthorized', message: 'bad key' } });
    await assert.rejects(() => appTester(App.authentication.test, bundle()), /invalid or revoked|Unauthorized|expired/i);
  });

  it('new_reply returns replies newest first and passes status', async () => {
    api().get('/replies').query({ limit: 100, status: 'positive' }).reply(200, { success: true, total: 2, limit: 100, offset: 0, items: [{ id: 1 }, { id: 3 }] });
    const r = await appTester(App.triggers.new_reply.operation.perform, bundle({ status: 'positive' }));
    assert.deepStrictEqual(r.map((x) => x.id), [3, 1]);
  });

  it('new_suppression builds ids and filters by type', async () => {
    api().get('/suppressions').query({ limit: 100 }).reply(200, { success: true, total: 2, limit: 100, offset: 0, items: [
      { email: 'a@x.com', type: 'unsubscribed', campaign_id: 1, created_at: '2026-12-01T00:00:00Z' },
      { email: 'b@x.com', type: 'hard_bounce', campaign_id: 1, created_at: '2026-12-02T00:00:00Z' } ] });
    const r = await appTester(App.triggers.new_suppression.operation.perform, bundle({ type: 'hard_bounce' }));
    assert.strictEqual(r.length, 1);
    assert.strictEqual(r[0].id, 'b@x.com|hard_bounce|2026-12-02T00:00:00Z');
  });

  it('add_subscribers posts list_name with name and extra emails', async () => {
    api().post('/subscribers/import', (b) => b.list_name === 'Webinar' && b.emails.length === 3 && b.emails[0].name === 'Alex' && b.emails[2] === 'c@x.com')
      .reply(200, { success: true, list: { id: 42, name: 'Webinar', added: 3, invalid: 0, duplicates: 0, suppressed: 0, total: 3 } });
    const r = await appTester(App.creates.add_subscribers.operation.perform, bundle({ list_name: 'Webinar', email: 'a@x.com', name: 'Alex', more_emails: 'b@x.com, c@x.com' }));
    assert.strictEqual(r.id, 42);
  });

  it('add_subscribers requires list and email', async () => {
    await assert.rejects(() => appTester(App.creates.add_subscribers.operation.perform, bundle({ email: 'a@x.com' })), /List Name/);
  });

  it('launch_campaign refuses without the permission safeguard (no request made)', async () => {
    await assert.rejects(() => appTester(App.creates.launch_campaign.operation.perform,
      bundle({ name: 'n', subject: 's', body: '<p>b</p>', recipients: 'a@x.com', confirm_permission: false })), /Confirm Permission/);
  });

  it('launch_campaign sends when confirmed', async () => {
    api().post('/campaigns/launch', (b) => b.name === 'n' && b.recipients.length === 2 && b.language === 'en' && b.enable_tracking === true)
      .reply(202, { success: true, id: 9, status: 'pending', scheduled_at: null, recipients: 2, suppressed: 0, stats_url: 'https://bulko.io/api/v1/campaigns/9/stats' });
    const r = await appTester(App.creates.launch_campaign.operation.perform,
      bundle({ name: 'n', subject: 's', body: '<p>b</p>', recipients: 'a@x.com\nb@x.com', confirm_permission: true, language: 'en', enable_tracking: true }));
    assert.strictEqual(r.id, 9);
    assert.strictEqual(r.success, undefined);
  });

  it('launch_campaign surfaces API errors', async () => {
    api().post('/campaigns/launch').reply(402, { success: false, error: { code: 'insufficient_credits', message: 'No email credits available' } });
    await assert.rejects(() => appTester(App.creates.launch_campaign.operation.perform,
      bundle({ name: 'n', subject: 's', body: 'b', subscriber_list_id: 3, confirm_permission: true })), /No email credits/);
  });

  it('verify_email flattens the result', async () => {
    api().post('/verify', { email: 'j@c.com' }).reply(200, { success: true, result: { email: 'j@c.com', status: 'valid', flags: ['free', 'role'] }, credits_left: 5 });
    const r = await appTester(App.creates.verify_email.operation.perform, bundle({ email: 'j@c.com' }));
    assert.strictEqual(r.flags, 'free, role');
    assert.strictEqual(r.credits_left, 5);
  });

  it('find_campaign_stats returns [] on 404 and the campaign otherwise', async () => {
    api().get('/campaigns/5/stats').reply(404, { success: false, error: { code: 'not_found', message: 'nope' } });
    assert.deepStrictEqual(await appTester(App.searches.find_campaign_stats.operation.perform, bundle({ campaign_id: 5 })), []);
    api().get('/campaigns/6/stats').reply(200, { success: true, campaign: { id: 6, name: 'x' } });
    const r = await appTester(App.searches.find_campaign_stats.operation.perform, bundle({ campaign_id: 6 }));
    assert.strictEqual(r[0].id, 6);
  });

  it('get_balance and check_suppression', async () => {
    api().get('/account/balance').reply(200, { success: true, balance: { email_credits: 7 } });
    assert.strictEqual((await appTester(App.creates.get_balance.operation.perform, bundle())).email_credits, 7);
    api().get('/suppressions/check').query({ email: 'a@x.com' }).reply(200, { success: true, email: 'a@x.com', suppressed: false, type: null });
    assert.strictEqual((await appTester(App.searches.check_suppression.operation.perform, bundle({ email: 'a@x.com' })))[0].suppressed, false);
  });
});
