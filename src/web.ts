import { WebPlugin } from '@capacitor/core';

import type { BuildInfoPlugin, BuildInfoResult, GetOptions } from './definitions';

type HostMatcher = (host: string) => boolean;

const MAX_DEVELOPER_HOSTS = 64;
const HOSTNAME = /^[a-z0-9-]+(\.[a-z0-9-]+)*$/;
const IPV6 = /^[0-9a-f:.]+$/;

/** Lower-cases a hostname and drops IPv6 brackets and a trailing dot. */
function normalize(host: string): string {
  return host
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, '')
    .replace(/\.$/, '');
}

/** Strict dotted-quad parse: four decimal parts, each 0–255. */
function ipv4(host: string): number | null {
  const parts = host.split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const byte = Number(part);
    if (byte > 255) return null;
    value = value * 256 + byte;
  }
  return value;
}

/** `a.b.c.d/n` with n from 8 to 32: a wider range is never a developer network. */
function cidr(pattern: string): HostMatcher | null {
  const [base, bits, extra] = pattern.split('/');
  if (extra !== undefined || !/^\d{1,2}$/.test(bits ?? '')) return null;
  const prefix = Number(bits);
  const network = ipv4(base);
  if (network === null || prefix < 8 || prefix > 32) return null;
  const size = 2 ** (32 - prefix);
  const start = network - (network % size);
  return (host) => {
    const address = ipv4(host);
    return address !== null && address >= start && address < start + size;
  };
}

/** One `developerHosts` entry, or `null` when it is not a valid pattern. */
function matcher(entry: unknown): HostMatcher | null {
  if (typeof entry !== 'string' || entry.length > 253) return null;
  const pattern = normalize(entry);
  if (pattern.includes('/')) return cidr(pattern);
  if (pattern.startsWith('*.')) {
    const suffix = pattern.slice(1);
    return HOSTNAME.test(suffix.slice(1)) ? (host) => host.endsWith(suffix) : null;
  }
  if (HOSTNAME.test(pattern) || (pattern.includes(':') && IPV6.test(pattern))) {
    return (host) => host === pattern;
  }
  return null;
}

const LOOPBACK: HostMatcher[] = [
  (host) => host === 'localhost' || host.endsWith('.localhost'),
  (host) => host === '::1',
  cidr('127.0.0.0/8') as HostMatcher,
];

/**
 * A page served from the developer's own machine: a loopback address, or one
 * of the extra hosts the app listed. Anything that is not a valid pattern is
 * ignored, so a mistake narrows the match instead of widening it.
 */
export function isDeveloperHost(hostname: string, developerHosts: unknown = []): boolean {
  const host = normalize(hostname);
  const extra = Array.isArray(developerHosts) ? developerHosts.slice(0, MAX_DEVELOPER_HOSTS) : [];
  const matchers = [...LOOPBACK, ...extra.map(matcher).filter((m): m is HostMatcher => m !== null)];
  return matchers.some((match) => match(host));
}

export class BuildInfoWeb extends WebPlugin implements BuildInfoPlugin {
  async get(options?: GetOptions): Promise<BuildInfoResult> {
    const developer = typeof location !== 'undefined' && isDeveloperHost(location.hostname, options?.developerHosts);
    return {
      debug: developer,
      simulator: false,
      installSource: developer ? 'developer' : 'unknown',
      version: '',
      build: '',
    };
  }
}
