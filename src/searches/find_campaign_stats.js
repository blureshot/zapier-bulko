'use strict';

const { BASE_URL } = require('./../common');

const perform = async (z, bundle) => {
  const response = await z.request({
    url: `${BASE_URL}/campaigns/${encodeURIComponent(bundle.inputData.campaign_id)}/stats`,
    skipThrowForStatus: true,
  });
  if (response.status === 404) {
    return [];
  }
  return [response.data.campaign];
};

module.exports = {
  key: 'find_campaign_stats',
  noun: 'Campaign',
  display: {
    label: 'Find Campaign Stats',
    description: 'Finds a campaign by ID and returns its delivery and engagement statistics.',
  },
  operation: {
    inputFields: [{ key: 'campaign_id', label: 'Campaign ID', type: 'integer', required: true }],
    perform,
    sample: {
      id: 142,
      name: 'Product update',
      status: 'completed',
      recipients: 200,
      sent: 198,
      failed: 2,
      opened: 84,
      clicked: 17,
      replies: 6,
      bounces: 2,
      unsubscribed: 1,
      created_at: '2026-12-05T16:00:00+00:00',
      completed_at: '2026-12-05T16:40:00+00:00',
    },
    outputFields: [
      { key: 'id', label: 'Campaign ID', type: 'integer' },
      { key: 'name', label: 'Name' },
      { key: 'status', label: 'Status' },
      { key: 'recipients', label: 'Recipients', type: 'integer' },
      { key: 'sent', label: 'Sent', type: 'integer' },
      { key: 'failed', label: 'Failed', type: 'integer' },
      { key: 'opened', label: 'Opened', type: 'integer' },
      { key: 'clicked', label: 'Clicked', type: 'integer' },
      { key: 'replies', label: 'Replies', type: 'integer' },
      { key: 'bounces', label: 'Bounces', type: 'integer' },
      { key: 'unsubscribed', label: 'Unsubscribed', type: 'integer' },
      { key: 'created_at', label: 'Created At', type: 'datetime' },
      { key: 'completed_at', label: 'Completed At', type: 'datetime' },
    ],
  },
};
