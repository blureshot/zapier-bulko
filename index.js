'use strict';

const { version } = require('./package.json');
const platformVersion = require('zapier-platform-core').version;
const { addAuth, handleErrors } = require('./src/common');
const authentication = require('./src/authentication');
const newReply = require('./src/triggers/new_reply');
const newSuppression = require('./src/triggers/new_suppression');
const addSubscribers = require('./src/creates/add_subscribers');
const launchCampaign = require('./src/creates/launch_campaign');
const verifyEmail = require('./src/creates/verify_email');
const findCampaignStats = require('./src/searches/find_campaign_stats');
const getBalance = require('./src/creates/get_balance');
const checkSuppression = require('./src/searches/check_suppression');

module.exports = {
  version,
  platformVersion,
  authentication,
  flags: { cleanInputData: false },
  beforeRequest: [addAuth],
  afterResponse: [handleErrors],
  triggers: { [newReply.key]: newReply, [newSuppression.key]: newSuppression },
  creates: {
    [addSubscribers.key]: addSubscribers,
    [launchCampaign.key]: launchCampaign,
    [verifyEmail.key]: verifyEmail,
    [getBalance.key]: getBalance,
  },
  searches: {
    [findCampaignStats.key]: findCampaignStats,
    [checkSuppression.key]: checkSuppression,
  },
};
