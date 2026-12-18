'use strict';

const { domainToASCII } = require('node:url');
const ADMIN_EMAIL = 'admin@modulos.in';

function parseEmailAddress(value) {
  const email = String(value ?? '').trim().toLowerCase();
  const firstAt = email.indexOf('@');
  if (firstAt < 1 || firstAt !== email.lastIndexOf('@') || firstAt === email.length - 1) return null;

  const local = email.slice(0, firstAt);
  const rawDomain = email.slice(firstAt + 1).replace(/\.+$/, '');
  if (!local || local.length > 64 || /\s/.test(local) || !rawDomain || /[\s/:?#@\\]/.test(rawDomain)) return null;

  const domain = domainToASCII(rawDomain).toLowerCase().replace(/\.+$/, '');
  if (!domain || domain.length > 253) return null;
  const labels = domain.split('.');
  if (labels.length < 2 || labels.some(label =>
    !label || label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)
  )) return null;

  return { email: `${local}@${domain}`, domain };
}

function normalizeBlocklist(blocklist) {
  const source = blocklist instanceof Set ? [...blocklist] : Array.from(blocklist || []);
  return new Set(source.map(value => {
    const domain = domainToASCII(String(value ?? '').trim().toLowerCase()).toLowerCase().replace(/\.+$/, '');
    return domain;
  }).filter(Boolean));
}

function isBlockedDomain(domain, blocklist) {
  const blocked = blocklist instanceof Set ? blocklist : normalizeBlocklist(blocklist);
  const labels = String(domain || '').split('.');
  for (let i = 0; i < labels.length - 1; i++) {
    if (blocked.has(labels.slice(i).join('.'))) return true;
  }
  return false;
}

function validateSignupEmail(value, blocklist) {
  const parsed = parseEmailAddress(value);
  if (!parsed) return 'invalid-email';
  if (parsed.email === ADMIN_EMAIL) return 'reserved-admin';
  if (isBlockedDomain(parsed.domain, blocklist)) return 'disposable-email';
  return null;
}

module.exports = {
  ADMIN_EMAIL,
  parseEmailAddress,
  normalizeBlocklist,
  isBlockedDomain,
  validateSignupEmail
};
