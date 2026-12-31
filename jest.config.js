const { pathsToModuleNameMapper } = require('ts-jest');
const paths = { ...require('./tsconfig.base.json').compilerOptions.paths };

// Jest scans mapper rules for every import. Share one rule for registered
// source packages with the usual entrypoint, preserving custom paths below.
const sources = [];
for (const [alias, targets] of Object.entries(paths)) {
  const source = /^@rad-ar\/(source-[a-z0-9-]+)$/.exec(alias)?.[1];
  if (
    source &&
    targets.length === 1 &&
    targets[0] === `packages/plugins/${source}/src/index.ts`
  ) {
    sources.push(source);
    delete paths[alias];
  }
}
const moduleNameMapper = pathsToModuleNameMapper(paths, { prefix: '<rootDir>/' });
if (sources.length) {
  moduleNameMapper[`^@rad-ar/(${sources.join('|')})$`] =
    '<rootDir>/packages/plugins/$1/src/index.ts';
}

/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/packages/', '<rootDir>/apps/', '<rootDir>/scripts/'],
  testMatch: ['**/__tests__/**/*.e2e-spec.ts', '**/__tests__/**/*.spec.ts'],
  moduleNameMapper,
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.base.json' }],
    // Transform ESM-only packages (uuid v13+ ships as ESM .js)
    '[/\\\\]node_modules[/\\\\]uuid[/\\\\].+\\.js$': ['ts-jest', {
      tsconfig: 'tsconfig.base.json',
      diagnostics: false,
    }],
  },
  transformIgnorePatterns: [
    'node_modules[/\\\\](?!(uuid)[/\\\\])',
  ],
  // E2E tests hit live APIs — give each test generous timeout
  testTimeout: 120_000,
  // Run test files sequentially to avoid rate-limiting
  maxWorkers: 1,
};
