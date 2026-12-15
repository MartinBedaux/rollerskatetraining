export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET;

  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET environment variable is required');
  }

  if (Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be at least 32 bytes long');
  }

  return secret;
}
