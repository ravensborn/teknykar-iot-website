import * as migration_20261223_193710_initial from './20261223_193710_initial';
import * as migration_20261223_203150_remove_packages from './20261223_203150_remove_packages';
import * as migration_20261223_204023_languages from './20261223_204023_languages';

export const migrations = [
  {
    up: migration_20261223_193710_initial.up,
    down: migration_20261223_193710_initial.down,
    name: '20261223_193710_initial',
  },
  {
    up: migration_20261223_203150_remove_packages.up,
    down: migration_20261223_203150_remove_packages.down,
    name: '20261223_203150_remove_packages',
  },
  {
    up: migration_20261223_204023_languages.up,
    down: migration_20261223_204023_languages.down,
    name: '20261223_204023_languages'
  },
];
