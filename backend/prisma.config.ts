import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

console.log("mamou",env('DATABASE_URL'))
export default defineConfig({
  schema: 'src/infra/prisma/schema',
  datasource: {
    url: env('DATABASE_URL'),
  },
  migrations:{
    path: 'src/infra/prisma/migrations',
  }
});

