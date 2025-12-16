// Jest setup file to register tsconfig-paths
import { register } from 'tsconfig-paths';
import * as path from 'path';

register({
  baseUrl: path.resolve(__dirname, '..'),
  paths: {
    'src/*': ['src/*'],
    '@global-types/*': ['../types/src/*'],
  },
});
