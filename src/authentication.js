'use strict';

const { BASE_URL } = require('./common');

const test = async (z, bundle) => {
  const response = await z.request({ url: `${BASE_URL}/account/balance` });
  return response.data;
};

module.exports = {
  type: 'custom',
  fields: [
    {
      key: 'api_key',
      label: 'API Key',
      type: 'password',
      required: true,
      helpText:
        'Create an API key in your [Bulko dashboard](https://bulko.io/en/accounts/api-keys/?utm_source=zapier&utm_medium=integration) (Account, API keys). It starts with `bulko_live_` and is shown only once.',
    },
  ],
  test,
  connectionLabel: 'Bulko ({{balance.email_credits}} email credits)',
};
