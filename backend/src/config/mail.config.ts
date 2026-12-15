export interface MailConfig {
  transport: 'smtp' | 'lettermint-api';
  from: string;
  lettermintApiToken?: string;
  contactEmail?: string;
  smtp?: {
    host: string;
    port: number;
    secure: boolean;
    auth?: {
      user: string;
      pass: string;
    };
  };
}

export function getMailConfig(
  env: NodeJS.ProcessEnv = process.env,
): MailConfig {
  const transport = env.MAIL_TRANSPORT?.trim();
  const from = env.MAIL_FROM?.trim();

  if (transport !== 'smtp' && transport !== 'lettermint-api') {
    throw new Error('MAIL_TRANSPORT must be either smtp or lettermint-api');
  }

  if (!from) {
    throw new Error('MAIL_FROM is not configured');
  }

  const contactEmail = env.CONTACT_EMAIL?.trim() || undefined;

  if (transport === 'lettermint-api') {
    const token = env.LETTERMINT_API_TOKEN?.trim();

    if (!token) {
      throw new Error('LETTERMINT_API_TOKEN is not configured');
    }

    return {
      transport,
      from,
      lettermintApiToken: token,
      ...(contactEmail ? { contactEmail } : {}),
    };
  }

  const host = env.SMTP_HOST?.trim();
  const rawPort = env.SMTP_PORT?.trim();
  const secure = env.SMTP_SECURE;
  const user = env.SMTP_USER?.trim();
  const password = env.SMTP_PASSWORD;

  if (!host) {
    throw new Error('SMTP_HOST is not configured');
  }

  if (
    !rawPort ||
    !/^\d+$/.test(rawPort) ||
    !Number.isSafeInteger(Number(rawPort)) ||
    Number(rawPort) < 1 ||
    Number(rawPort) > 65535
  ) {
    throw new Error('SMTP_PORT must be an integer between 1 and 65535');
  }

  if (secure !== 'true' && secure !== 'false') {
    throw new Error('SMTP_SECURE must be either "true" or "false"');
  }

  if ((user && !password) || (!user && password)) {
    throw new Error(
      'SMTP_USER and SMTP_PASSWORD must either both be set or both be empty.',
    );
  }

  return {
    transport,
    from,
    ...(contactEmail ? { contactEmail } : {}),
    smtp: {
      host,
      port: Number(rawPort),
      secure: secure === 'true',
      ...(user && password
        ? {
            auth: {
              user,
              pass: password,
            },
          }
        : {}),
    },
  };
}
