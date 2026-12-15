export function getCookieDomain(
  env: NodeJS.ProcessEnv = process.env,
): string | undefined {
  const rawDomain = env.COOKIE_DOMAIN?.trim();

  if (!rawDomain) {
    return undefined;
  }

  const domain = rawDomain.startsWith('.') ? rawDomain.slice(1) : rawDomain;

  if (
    domain.length > 253 ||
    domain.includes('://') ||
    domain.includes('/') ||
    domain.includes(':') ||
    domain.endsWith('.') ||
    !/^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)(?:\.(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?))*$/.test(
      domain,
    )
  ) {
    throw new Error('COOKIE_DOMAIN must be a valid domain name');
  }

  return rawDomain;
}
