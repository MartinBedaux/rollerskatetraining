import 'dotenv/config';
import { DataSource } from 'typeorm';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { getDatabaseConfig } from './database.config.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const databaseConfig = getDatabaseConfig();

const dataSource = new DataSource({
  type: 'mysql',
  ...databaseConfig,
  timezone: 'Z',
  entities: [resolve(__dirname, '../modules/**/*.entity{.ts,.js}')],
  synchronize: false,
  migrations: [resolve(__dirname, '../migrations/**/*{.ts,.js}')],
});

export default dataSource;
