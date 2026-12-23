import * as migration_20261223_193710_initial from './20261223_193710_initial';
import * as migration_20261223_203150_remove_packages from './20261223_203150_remove_packages';

export const migrations = [
  {
    up: migration_20261223_193710_initial.up,
    down: migration_20261223_193710_initial.down,
    name: '20261223_193710_initial',
  },
  {
    up: migration_20261223_203150_remove_packages.up,
    down: migration_20261223_203150_remove_packages.down,
    name: '20261223_203150_remove_packages'
  },
];
