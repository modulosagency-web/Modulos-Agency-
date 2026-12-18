'use strict';

const { beforeUserCreated, HttpsError } = require('firebase-functions/v2/identity');
const { disposableEmailBlocklist } = require('disposable-email-domains-js');
const { normalizeBlocklist, validateSignupEmail } = require('./email-policy');

const blockedDomains = normalizeBlocklist(disposableEmailBlocklist());
const rejectionMessages = {
  'invalid-email': 'A valid email address is required.',
  'reserved-admin': 'That email address is reserved for the MODULOS administrator.',
  'disposable-email': 'Temporary or disposable email addresses are not accepted.'
};

// Requires Firebase Authentication with Identity Platform and deployment to the
// same Firebase project used by the static MODULOS portal.
exports.enforcePortalSignupEmailPolicy = beforeUserCreated(
  { region: 'asia-southeast1', timeoutSeconds: 7 },
  event => {
    const reason = validateSignupEmail(event.data?.email, blockedDomains);
    if (reason) throw new HttpsError('invalid-argument', rejectionMessages[reason]);
  }
);
