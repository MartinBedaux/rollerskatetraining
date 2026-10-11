import 'dotenv/config';
import { DataSource } from 'typeorm';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const config = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  // entities: [__dirname + '/**/*.entity.ts'],
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: false,
  // migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
  migrations: [__dirname + '/migrations/**/*.ts'],
});

export default config;
