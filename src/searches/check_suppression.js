'use strict';

const { BASE_URL } = require('./../common');

const perform = async (z, bundle) => {
  const response = await z.request({ url: `${BASE_URL}/suppressions/check`, params: { email: String(bundle.inputData.email).trim() } });
  const { email, suppressed, type } = response.data;
  return [{ id: email, email, suppressed, type: type || '' }];
};

module.exports = {
  key: 'check_suppression',
  noun: 'Suppression Status',
  display: {
    label: 'Find Suppression Status',
    description: 'Checks whether Bulko will refuse to send to an address (unsubscribed, hard bounce or complaint).',
  },
  operation: {
    inputFields: [{ key: 'email', label: 'Email', required: true }],
    perform,
    sample: { id: 'jane@example.com', email: 'jane@example.com', suppressed: true, type: 'unsubscribed' },
    outputFields: [
      { key: 'email', label: 'Email' },
      { key: 'suppressed', label: 'Suppressed', type: 'boolean' },
      { key: 'type', label: 'Type' },
    ],
  },
};
