import { DEFAULT_CONFIG, normalizeConfig } from '../engine/config.js';

/** Settings (not the image) are stored in the URL hash as base64url JSON of the non-default keys. */

function toBase64Url(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeConfig(cfg) {
  const diff = {};
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (cfg[key] !== DEFAULT_CONFIG[key]) diff[key] = cfg[key];
  }
  // Always written, even when empty: no #c= at all means "open on the default preset"
  return toBase64Url(JSON.stringify(diff));
}

export function decodeConfig(str) {
  try {
    return normalizeConfig(JSON.parse(fromBase64Url(str)));
  } catch {
    return normalizeConfig({});
  }
}

export function readConfigFromHash() {
  const match = location.hash.match(/[#&]c=([\w-]+)/);
  return match ? decodeConfig(match[1]) : normalizeConfig({});
}

export function writeConfigToHash(cfg) {
  const encoded = encodeConfig(cfg);
  history.replaceState(null, '', encoded ? `#c=${encoded}` : location.pathname + location.search);
}
