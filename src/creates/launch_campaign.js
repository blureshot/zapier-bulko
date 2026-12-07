'use strict';

const { BASE_URL, parseEmails } = require('./../common');

const perform = async (z, bundle) => {
  const d = bundle.inputData;
  const confirmed = d.confirm_permission === true || String(d.confirm_permission).toLowerCase() === 'true' || String(d.confirm_permission).toLowerCase() === 'yes';
  if (!confirmed) {
    throw new z.errors.HaltedError(
      'Campaign not sent: "Confirm Permission to Email" must be Yes. Only email recipients who agreed to hear from you, and follow the Bulko Acceptable Use Policy (https://bulko.io/en/acceptable-use/).'
    );
  }
  const recipients = parseEmails(d.recipients);
  if (!recipients.length && !d.subscriber_list_id) {
    throw new z.errors.HaltedError('Provide Recipients or a Subscriber List ID.');
  }
  if (recipients.length && d.subscriber_list_id) {
    throw new z.errors.HaltedError('Use either Recipients or a Subscriber List ID, not both.');
  }
  const body = { name: d.name, subject: d.subject, body: d.body };
  if (d.subscriber_list_id) {
    body.subscriber_list_id = Number(d.subscriber_list_id);
  } else {
    body.recipients = recipients;
  }
  ['reply_to', 'sender_name', 'scheduled_at', 'language'].forEach((k) => {
    if (d[k]) body[k] = d[k];
  });
  if (d.enable_tracking !== undefined && d.enable_tracking !== '') {
    body.enable_tracking = d.enable_tracking === true || String(d.enable_tracking).toLowerCase() === 'true';
  }
  const response = await z.request({ url: `${BASE_URL}/campaigns/launch`, method: 'POST', body });
  const { success, ...rest } = response.data;
  return rest;
};

module.exports = {
  key: 'launch_campaign',
  noun: 'Campaign',
  display: {
    label: 'Launch Campaign',
    description: 'Creates an email campaign and queues it for sending. This sends real email and uses email credits.',
  },
  operation: {
    inputFields: [
      {
        key: 'confirm_permission',
        label: 'Confirm Permission to Email',
        type: 'boolean',
        required: true,
        helpText:
          'Safeguard. Choose Yes only if every recipient agreed to receive this email and the campaign follows the [Bulko Acceptable Use Policy](https://bulko.io/en/acceptable-use/). When this is not Yes, nothing is sent.',
      },
      { key: 'name', label: 'Campaign Name', required: true, helpText: 'Internal name, up to 100 characters.' },
      { key: 'subject', label: 'Subject', required: true, helpText: 'Up to 255 characters.' },
      { key: 'body', label: 'Email Body (HTML)', type: 'text', required: true, helpText: 'HTML content, for example `<p>Hello, here is the update you requested.</p>`.' },
      {
        key: 'recipients',
        label: 'Recipients',
        required: false,
        helpText: 'Email addresses separated by commas or new lines. Provide this **or** Subscriber List ID.',
      },
      {
        key: 'subscriber_list_id',
        label: 'Subscriber List ID',
        type: 'integer',
        required: false,
        helpText: 'Send to an imported list (see the Add Subscribers to List action).',
      },
      { key: 'sender_name', label: 'Sender Name', required: false, helpText: 'Display name in the From header, for example `Alex from Acme`.' },
      { key: 'reply_to', label: 'Reply-To', required: false, helpText: 'Address that receives replies.' },
      {
        key: 'scheduled_at',
        label: 'Schedule For',
        type: 'datetime',
        required: false,
        helpText: 'Future date and time with timezone. Leave empty to send right away.',
      },
      { key: 'language', label: 'Language', required: false, choices: { en: 'English', ru: 'Russian' }, default: 'en' },
      { key: 'enable_tracking', label: 'Track Opens and Clicks', type: 'boolean', required: false, default: 'true' },
    ],
    perform,
    sample: {
      id: 142,
      status: 'pending',
      scheduled_at: null,
      recipients: 2,
      suppressed: 0,
      stats_url: 'https://bulko.io/api/v1/campaigns/142/stats',
    },
    outputFields: [
      { key: 'id', label: 'Campaign ID', type: 'integer' },
      { key: 'status', label: 'Status' },
      { key: 'scheduled_at', label: 'Scheduled At', type: 'datetime' },
      { key: 'recipients', label: 'Recipients', type: 'integer' },
      { key: 'suppressed', label: 'Suppressed', type: 'integer' },
      { key: 'stats_url', label: 'Stats URL' },
    ],
  },
};
