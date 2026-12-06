import { WebPlugin } from '@capacitor/core';

import type { BuildInfoPlugin, BuildInfoResult } from './definitions';

/**
 * A page served from the developer's own machine or local network: localhost,
 * loopback, `.local` names and private IPv4 ranges.
 */
export function isLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local')) return true;
  if (host === '::1' || host === '0.0.0.0') return true;
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
  if (!ipv4) return false;
  const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
  return a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31);
}

export class BuildInfoWeb extends WebPlugin implements BuildInfoPlugin {
  async get(): Promise<BuildInfoResult> {
    const local = typeof location !== 'undefined' && isLocalHost(location.hostname);
    return {
      debug: local,
      simulator: false,
      installSource: local ? 'developer' : 'unknown',
      version: '',
      build: '',
    };
  }
}
