'use strict';

const { BASE_URL } = require('./../common');

const perform = async (z) => {
  const response = await z.request({ url: `${BASE_URL}/account/balance` });
  return response.data.balance;
};

module.exports = {
  key: 'get_balance',
  noun: 'Balance',
  display: {
    label: 'Get Account Balance',
    description: 'Returns your current email, verification and AI credits and lifetime emails sent.',
  },
  operation: {
    inputFields: [],
    perform,
    sample: { email_credits: 4800, verify_credits: 250, ai_credits: 100, unlimited: false, total_emails_sent: 15230 },
    outputFields: [
      { key: 'email_credits', label: 'Email Credits', type: 'integer' },
      { key: 'verify_credits', label: 'Verification Credits', type: 'integer' },
      { key: 'ai_credits', label: 'AI Credits', type: 'integer' },
      { key: 'unlimited', label: 'Unlimited Plan', type: 'boolean' },
      { key: 'total_emails_sent', label: 'Total Emails Sent', type: 'integer' },
    ],
  },
};
