import { WebPlugin } from '@capacitor/core';

import type { BuildInfoPlugin, BuildInfoResult } from './definitions';

export class BuildInfoWeb extends WebPlugin implements BuildInfoPlugin {
  async get(): Promise<BuildInfoResult> {
    return {
      debug: false,
      simulator: false,
      installSource: 'unknown',
      version: '',
      build: '',
    };
  }
}
