export function getFrontendUrl(env: NodeJS.ProcessEnv = process.env): string {
  const frontendUrl = env.FRONTEND_URL?.trim();

  if (!frontendUrl) {
    throw new Error('FRONTEND_URL environment variable is required');
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(frontendUrl);
  } catch {
    throw new Error('FRONTEND_URL must be a valid URL');
  }

  if (
    !['http:', 'https:'].includes(parsedUrl.protocol) ||
    parsedUrl.pathname !== '/' ||
    parsedUrl.username ||
    parsedUrl.password ||
    parsedUrl.search ||
    parsedUrl.hash
  ) {
    throw new Error('FRONTEND_URL must be a valid HTTP(S) origin');
  }

  if (env.NODE_ENV === 'production' && parsedUrl.protocol !== 'https:') {
    throw new Error('FRONTEND_URL must use HTTPS in production');
  }

  return parsedUrl.origin;
}
