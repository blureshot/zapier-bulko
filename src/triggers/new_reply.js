'use strict';

const { BASE_URL } = require('./../common');

const perform = async (z, bundle) => {
  const params = { limit: 100 };
  if (bundle.inputData.status) {
    params.status = bundle.inputData.status;
  }
  const response = await z.request({ url: `${BASE_URL}/replies`, params });
  const items = (response.data && response.data.items) || [];
  // newest first; Zapier de-duplicates on `id`
  return items.sort((a, b) => b.id - a.id);
};

module.exports = {
  key: 'new_reply',
  noun: 'Reply',
  display: {
    label: 'New Reply',
    description: 'Triggers when a reply or bounce notice arrives for one of your Bulko campaigns.',
  },
  operation: {
    type: 'polling',
    inputFields: [
      {
        key: 'status',
        label: 'Reply Status',
        required: false,
        choices: {
          pending: 'Pending',
          positive: 'Positive',
          negative: 'Negative',
          manual_review: 'Manual review',
          unmatched: 'Unmatched',
          bounce: 'Bounce',
        },
        helpText: 'Only trigger for replies with this status. Leave empty for all replies.',
      },
    ],
    perform,
    sample: {
      id: 6950,
      campaign_id: 142,
      campaign_name: 'Product update',
      from: 'alex@example.com',
      subject: 'Re: A useful update for your team',
      body: 'Thanks, this looks interesting. Can we talk on Thursday?',
      status: 'positive',
      confidence: 0.94,
      sentiment: 'positive',
      is_bounce: false,
      received_at: '2026-12-05T16:00:00+00:00',
    },
    outputFields: [
      { key: 'id', label: 'Reply ID', type: 'integer' },
      { key: 'campaign_id', label: 'Campaign ID', type: 'integer' },
      { key: 'campaign_name', label: 'Campaign Name' },
      { key: 'from', label: 'From Email' },
      { key: 'subject', label: 'Subject' },
      { key: 'body', label: 'Body' },
      { key: 'status', label: 'Status' },
      { key: 'confidence', label: 'Confidence', type: 'number' },
      { key: 'sentiment', label: 'Sentiment' },
      { key: 'is_bounce', label: 'Is Bounce', type: 'boolean' },
      { key: 'received_at', label: 'Received At', type: 'datetime' },
    ],
  },
};
