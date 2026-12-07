'use strict';

const { BASE_URL } = require('./../common');

const perform = async (z, bundle) => {
  const response = await z.request({ url: `${BASE_URL}/verify`, method: 'POST', body: { email: String(bundle.inputData.email).trim() } });
  const { result, credits_left } = response.data;
  return { ...result, flags: (result.flags || []).join(', '), credits_left };
};

module.exports = {
  key: 'verify_email',
  noun: 'Email Verification',
  display: {
    label: 'Verify Email Address',
    description: 'Checks one email address in real time (valid, invalid, accept-all, disposable, role, typo). Uses 1 verification credit.',
  },
  operation: {
    inputFields: [{ key: 'email', label: 'Email', required: true }],
    perform,
    sample: {
      email: 'jane@company.com',
      status: 'valid',
      score: 96,
      reason: 'mailbox_exists',
      flags: 'free',
      suggestion: null,
      mx: 'mx1.company.com',
      free: false,
      role: false,
      disposable: false,
      credits_left: 999,
    },
    outputFields: [
      { key: 'email', label: 'Email' },
      { key: 'status', label: 'Status' },
      { key: 'score', label: 'Score', type: 'integer' },
      { key: 'reason', label: 'Reason' },
      { key: 'flags', label: 'Flags' },
      { key: 'suggestion', label: 'Suggested Correction' },
      { key: 'mx', label: 'MX Host' },
      { key: 'free', label: 'Free Provider', type: 'boolean' },
      { key: 'role', label: 'Role Address', type: 'boolean' },
      { key: 'disposable', label: 'Disposable', type: 'boolean' },
      { key: 'credits_left', label: 'Verification Credits Left', type: 'integer' },
    ],
  },
};
