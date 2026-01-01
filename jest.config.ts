import type { Config } from 'jest';
import { getJestProjectsAsync } from '@nx/jest';

export default async (): Promise<Config> => ({
  projects: await getJestProjectsAsync(),
  // moduleNameMapper: {
  //   // This is a workaround for https://github.com/uuidjs/uuid/pull/616
  //   '^uuid$': require.resolve('uuid'),
  //   '^nanoid$': require.resolve('nanoid'),
  // },
  // transformIgnorePatterns: [
  //   '<rootDir>/node_modules/(?!nanoid)',
  // ],
});
