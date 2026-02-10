import ReactorModule from '@adobe/reactor-sdk';
const Reactor = (ReactorModule as any).default || ReactorModule;
import type { EnvironmentConfig } from '../types/index.js';

export function createReactor(accessToken: string, environment: EnvironmentConfig): Reactor {
  return new Reactor(accessToken, {
    reactorUrl: environment.reactorUrl,
  });
}
