module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        'domain',
        'data',
        'core',
        'shared',
        'shell',
        'terminal',
        'landing',
        'about',
        'projects',
        'technologies',
        'contact',
        'styles',
        'ci',
        'deps',
        'docs',
        'e2e',
        'release',
      ],
    ],
  },
};
