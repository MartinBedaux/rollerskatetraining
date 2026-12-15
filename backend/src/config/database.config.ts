export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

export function getDatabaseConfig(
  env: NodeJS.ProcessEnv = process.env,
): DatabaseConfig {
  function getRequiredEnv(name: string): string {
    const value = env[name]?.trim();

    if (!value) {
      throw new Error(`${name} environment variable is required`);
    }

    return value;
  }

  const host = getRequiredEnv('DB_HOST');
  const username = getRequiredEnv('DB_USERNAME');
  const database = getRequiredEnv('DB_DATABASE');

  const rawDbPort = getRequiredEnv('DB_PORT');

  if (!/^\d+$/.test(rawDbPort)) {
    throw new Error('DB_PORT must be an integer between 1 and 65535');
  }

  const port = Number(rawDbPort);

  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be an integer between 1 and 65535');
  }

  return {
    host,
    port,
    username,
    password: env.DB_PASSWORD ?? '',
    database,
  };
}
