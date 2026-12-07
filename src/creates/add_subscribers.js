'use strict';

const { BASE_URL, parseEmails } = require('./../common');

const perform = async (z, bundle) => {
  const { list_name, subscriber_list_id, email, name, more_emails } = bundle.inputData;
  if (!list_name && !subscriber_list_id) {
    throw new z.errors.HaltedError('Provide either a List Name (creates or reuses a list) or a Subscriber List ID.');
  }
  const emails = [];
  if (email) {
    emails.push(name ? { email: String(email).trim(), name } : String(email).trim());
  }
  parseEmails(more_emails).forEach((e) => emails.push(e));
  if (!emails.length) {
    throw new z.errors.HaltedError('Provide at least one email address.');
  }
  if (emails.length > 10000) {
    throw new z.errors.HaltedError('You can import up to 10,000 addresses per call.');
  }
  const body = { emails };
  if (subscriber_list_id) {
    body.subscriber_list_id = Number(subscriber_list_id);
  } else {
    body.list_name = list_name;
  }
  const response = await z.request({ url: `${BASE_URL}/subscribers/import`, method: 'POST', body });
  return response.data.list;
};

module.exports = {
  key: 'add_subscribers',
  noun: 'Subscriber',
  display: {
    label: 'Add Subscribers to List',
    description: 'Adds one or more email addresses to a Bulko subscriber list (creates the list by name if needed).',
  },
  operation: {
    inputFields: [
      { key: 'email', label: 'Email', required: false, helpText: 'The address to add.' },
      { key: 'name', label: 'Name', required: false, helpText: 'Optional contact name for the address above.' },
      {
        key: 'list_name',
        label: 'List Name',
        required: false,
        helpText: 'Name of the list. It is created on first use. Provide this **or** Subscriber List ID.',
      },
      {
        key: 'subscriber_list_id',
        label: 'Subscriber List ID',
        type: 'integer',
        required: false,
        helpText: 'Add to an existing list by ID (returned as `id` by this action). Used instead of List Name when set.',
      },
      {
        key: 'more_emails',
        label: 'More Emails',
        required: false,
        helpText: 'Optional extra addresses separated by commas or new lines (up to 10,000 in total). Invalid, duplicate and suppressed addresses are skipped.',
      },
    ],
    perform,
    sample: {
      id: 42,
      name: 'Webinar attendees',
      added: 2,
      invalid: 0,
      duplicates: 0,
      suppressed: 0,
      total: 2,
    },
    outputFields: [
      { key: 'id', label: 'List ID', type: 'integer' },
      { key: 'name', label: 'List Name' },
      { key: 'added', label: 'Added', type: 'integer' },
      { key: 'invalid', label: 'Invalid', type: 'integer' },
      { key: 'duplicates', label: 'Duplicates', type: 'integer' },
      { key: 'suppressed', label: 'Suppressed', type: 'integer' },
      { key: 'total', label: 'Total in List', type: 'integer' },
    ],
  },
};
