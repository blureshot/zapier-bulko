'use strict';

const BASE_URL = 'https://bulko.io/api/v1';

const addAuth = (request, z, bundle) => {
  request.headers = request.headers || {};
  request.headers.Authorization = `Bearer ${bundle.authData.api_key}`;
  request.headers.Accept = 'application/json';
  request.headers['User-Agent'] = 'Zapier-Bulko/1.0 (+https://bulko.io)';
  return request;
};

const handleErrors = (response, z) => {
  if (response.status === 404 && response.request && response.request.skipThrowForStatus) {
    return response;
  }
  if (response.status === 401) {
    throw new z.errors.ExpiredAuthError(
      'Your Bulko API key is missing, invalid or revoked. Create a new key in the Bulko dashboard (API section) and reconnect.'
    );
  }
  if (response.status >= 400) {
    let message = `Bulko API error (HTTP ${response.status})`;
    try {
      const body = response.data || JSON.parse(response.content);
      if (body && body.error && body.error.message) {
        message = body.error.message;
      }
    } catch (e) {
      // keep the generic message
    }
    if (response.status === 429) {
      message = 'Bulko rate limit reached (60 requests per minute). Zapier will retry.';
    }
    throw new z.errors.Error(message, (response.data && response.data.error && response.data.error.code) || 'bulko_error', response.status);
  }
  return response;
};

// Accepts a comma/semicolon/newline separated string or an array.
const parseEmails = (value) => {
  const list = Array.isArray(value) ? value : [value];
  return list
    .filter((v) => v !== undefined && v !== null)
    .flatMap((v) => String(v).split(/[\n,;]+/))
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
};

module.exports = { BASE_URL, addAuth, handleErrors, parseEmails };
