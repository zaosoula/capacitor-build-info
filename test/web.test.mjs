import assert from 'node:assert/strict';
import test from 'node:test';
import { isLocalHost } from '../dist/esm/web.js';

test('developer machines and local networks are local', () => {
  for (const host of [
    'localhost',
    'LOCALHOST',
    'app.localhost',
    'mac.local',
    '127.0.0.1',
    '[::1]',
    '::1',
    '0.0.0.0',
    '10.0.0.5',
    '172.16.0.1',
    '172.31.255.255',
    '192.168.1.20',
  ]) {
    assert.equal(isLocalHost(host), true, host);
  }
});

test('public hosts are not local', () => {
  for (const host of [
    'culture-club.app',
    'example.com',
    '172.15.0.1',
    '172.32.0.1',
    '8.8.8.8',
    '192.169.0.1',
    'localhost.example.com',
  ]) {
    assert.equal(isLocalHost(host), false, host);
  }
});
