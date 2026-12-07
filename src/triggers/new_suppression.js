'use strict';

const { BASE_URL } = require('./../common');

const perform = async (z, bundle) => {
  const params = { limit: 100 };
  const response = await z.request({ url: `${BASE_URL}/suppressions`, params });
  let items = (response.data && response.data.items) || [];
  if (bundle.inputData.type) {
    items = items.filter((i) => i.type === bundle.inputData.type);
  }
  // the API has no id field: email + type + timestamp identifies an entry
  return items.map((i) => ({ id: `${i.email}|${i.type}|${i.created_at}`, ...i }));
};

module.exports = {
  key: 'new_suppression',
  noun: 'Suppressed Address',
  display: {
    label: 'New Suppressed Address',
    description: 'Triggers when an address is added to your suppression list (unsubscribe, hard bounce or spam complaint).',
  },
  operation: {
    type: 'polling',
    inputFields: [
      {
        key: 'type',
        label: 'Suppression Type',
        required: false,
        choices: {
          unsubscribed: 'Unsubscribed',
          hard_bounce: 'Hard bounce',
          complaint: 'Spam complaint',
          blocked: 'Blocked',
        },
        helpText: 'Only trigger for this type. Leave empty for all types.',
      },
    ],
    perform,
    sample: {
      id: 'jane@example.com|unsubscribed|2026-12-05T16:00:00+00:00',
      email: 'jane@example.com',
      type: 'unsubscribed',
      campaign_id: 142,
      created_at: '2026-12-05T16:00:00+00:00',
    },
    outputFields: [
      { key: 'id', label: 'ID' },
      { key: 'email', label: 'Email' },
      { key: 'type', label: 'Type' },
      { key: 'campaign_id', label: 'Campaign ID', type: 'integer' },
      { key: 'created_at', label: 'Created At', type: 'datetime' },
    ],
  },
};
