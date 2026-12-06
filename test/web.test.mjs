import assert from 'node:assert/strict';
import test from 'node:test';

import { isDeveloperHost } from '../dist/esm/web.js';

const expectEach = (hosts, extra, expected) => {
  for (const host of hosts)
    assert.equal(isDeveloperHost(host, extra), expected, `${host} with ${JSON.stringify(extra)}`);
};

test('loopback addresses are developer hosts by default', () => {
  expectEach(
    ['localhost', 'LOCALHOST', 'localhost.', 'app.localhost', '127.0.0.1', '127.255.0.9', '[::1]', '::1'],
    [],
    true,
  );
});

test('private networks and public hosts are not, by default', () => {
  expectEach(
    [
      '10.0.0.5',
      '172.16.0.1',
      '192.168.1.20',
      'mac.local',
      '0.0.0.0',
      'culture-club.app',
      'localhost.example.com',
      '128.0.0.1',
    ],
    [],
    false,
  );
});

test('an exact host matches only itself', () => {
  expectEach(['dev.example.test', 'DEV.example.test'], ['dev.example.test'], true);
  expectEach(['example.test', 'a.dev.example.test', 'dev.example.test.evil.com'], ['dev.example.test'], false);
});

test('a subdomain wildcard matches subdomains, not the bare domain or look-alikes', () => {
  expectEach(['mac.local', 'a.b.local'], ['*.local'], true);
  expectEach(['local', 'evillocal', 'mac.local.evil.com'], ['*.local'], false);
});

test('a CIDR range matches its addresses only', () => {
  expectEach(['192.168.1.0', '192.168.1.255'], ['192.168.1.0/24'], true);
  expectEach(['192.168.2.1', '192.168.1', '192.168.1.256', 'mac.local'], ['192.168.1.0/24'], false);
});

test('invalid or overly wide entries are ignored, never widening the match', () => {
  const invalid = [
    '*',
    '*.',
    '',
    '0.0.0.0/0',
    '10.0.0.0/7',
    '10.0.0.0/33',
    '300.1.1.1/24',
    'a b',
    '*.com/8',
    42,
    null,
    { host: 'x' },
  ];
  expectEach(['10.0.0.1', 'example.com', 'anything'], invalid, false);
  expectEach(['example.com'], 'example.com', false);
});

test('only the first 64 entries are read', () => {
  const many = Array.from({ length: 64 }, (_, i) => `host${i}.test`);
  assert.equal(isDeveloperHost('host63.test', many), true);
  assert.equal(isDeveloperHost('late.test', [...many, 'late.test']), false);
});
