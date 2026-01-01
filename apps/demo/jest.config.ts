export default {
  displayName: 'demo',
  preset: '../../jest.preset.js',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  coverageDirectory: '../../coverage/apps/demo',
  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig: '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex: '\\.(html|svg)$',
      },
    ],
  },
  // moduleNameMapper: {
  //   // This is a workaround for https://github.com/uuidjs/uuid/pull/616
  //   '^uuid$': require.resolve('uuid'),
  //   '^nanoid$': require.resolve('nanoid'),
  // },
  transformIgnorePatterns: [
    'node_modules/(?!.*\\.mjs$)',
    // '<rootDir>/node_modules/(?!nanoid)',
  ],
  snapshotSerializers: [
    'jest-preset-angular/build/serializers/no-ng-attributes',
    'jest-preset-angular/build/serializers/ng-snapshot',
    'jest-preset-angular/build/serializers/html-comment',
  ],
};
