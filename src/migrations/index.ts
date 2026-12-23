import * as migration_20261223_193710_initial from './20261223_193710_initial';

export const migrations = [
  {
    up: migration_20261223_193710_initial.up,
    down: migration_20261223_193710_initial.down,
    name: '20261223_193710_initial'
  },
];
