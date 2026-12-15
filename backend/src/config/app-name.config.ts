export function getAppName(env: NodeJS.ProcessEnv = process.env): string {
  const appName = env.APP_NAME?.trim();

  if (!appName) {
    throw new Error('APP_NAME environment variable is required');
  }

  return appName;
}
