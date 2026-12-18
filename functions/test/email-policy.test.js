'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { disposableEmailBlocklist } = require('disposable-email-domains-js');
const {
  ADMIN_EMAIL,
  parseEmailAddress,
  normalizeBlocklist,
  isBlockedDomain,
  validateSignupEmail
} = require('../email-policy');

const packageList = normalizeBlocklist(disposableEmailBlocklist());
const browserList = normalizeBlocklist(JSON.parse(fs.readFileSync(
  path.join(__dirname, '../../assets/auth/disposable-email-domains.json'), 'utf8'
)));

test('browser and server blocklists are the same package snapshot', () => {
  assert.ok(packageList.size > 5000);
  assert.deepEqual(browserList, packageList);
});

test('normalizes an email and internationalized domain', () => {
  assert.deepEqual(parseEmailAddress('  Client@BÜCHER.example.  '), {
    email: 'client@xn--bcher-kva.example',
    domain: 'xn--bcher-kva.example'
  });
});

test('accepts a non-disposable permanent mailbox', () => {
  assert.equal(validateSignupEmail('client@example.org', packageList), null);
});

test('rejects known disposable domains case-insensitively', () => {
  assert.equal(validateSignupEmail('visitor@10MinuteMail.com', packageList), 'disposable-email');
});

test('rejects subdomains of listed disposable domains', () => {
  assert.equal(isBlockedDomain('mx.mail.10minutemail.com', packageList), true);
});

test('reserves the administrator address, case-insensitively', () => {
  assert.equal(validateSignupEmail('ADMIN@MODULOS.IN', packageList), 'reserved-admin');
  assert.equal(validateSignupEmail(ADMIN_EMAIL, packageList), 'reserved-admin');
});

test('rejects malformed or missing email addresses', () => {
  assert.equal(validateSignupEmail('not-an-email', packageList), 'invalid-email');
  assert.equal(validateSignupEmail('person@@example.com', packageList), 'invalid-email');
  assert.equal(validateSignupEmail('', packageList), 'invalid-email');
});
