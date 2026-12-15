import { getMailConfig } from './mail.config.js';

describe('getMailConfig', () => {
  const smtpEnv = {
    MAIL_TRANSPORT: 'smtp',
    MAIL_FROM: 'noreply@example.com',
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_SECURE: 'true',
    SMTP_USER: 'smtp-user',
    SMTP_PASSWORD: 'smtp-password',
  };

  const lettermintEnv = {
    MAIL_TRANSPORT: 'lettermint-api',
    MAIL_FROM: 'noreply@example.com',
    LETTERMINT_API_TOKEN: 'test-token',
  };

  it('should return a valid SMTP configuration with authentication', () => {
    expect(getMailConfig(smtpEnv)).toEqual({
      transport: 'smtp',
      from: 'noreply@example.com',
      smtp: {
        host: 'smtp.example.com',
        port: 587,
        secure: true,
        auth: {
          user: 'smtp-user',
          pass: 'smtp-password',
        },
      },
    });
  });

  it('should return a valid SMTP configuration without authentication', () => {
    expect(
      getMailConfig({
        ...smtpEnv,
        SMTP_USER: '',
        SMTP_PASSWORD: '',
        SMTP_SECURE: 'false',
      }),
    ).toEqual({
      transport: 'smtp',
      from: 'noreply@example.com',
      smtp: {
        host: 'smtp.example.com',
        port: 587,
        secure: false,
      },
    });
  });

  it('should trim SMTP configuration values where applicable', () => {
    expect(
      getMailConfig({
        ...smtpEnv,
        MAIL_TRANSPORT: ' smtp ',
        MAIL_FROM: ' noreply@example.com ',
        SMTP_HOST: ' smtp.example.com ',
        SMTP_PORT: ' 587 ',
        SMTP_USER: ' smtp-user ',
      }).smtp,
    ).toEqual({
      host: 'smtp.example.com',
      port: 587,
      secure: true,
      auth: {
        user: 'smtp-user',
        pass: 'smtp-password',
      },
    });
  });

  it('should include an optional contact email', () => {
    expect(
      getMailConfig({
        ...smtpEnv,
        CONTACT_EMAIL: ' contact@example.com ',
      }).contactEmail,
    ).toBe('contact@example.com');
  });

  it('should omit an empty optional contact email', () => {
    expect(
      getMailConfig({
        ...smtpEnv,
        CONTACT_EMAIL: ' ',
      }),
    ).not.toHaveProperty('contactEmail');
  });

  it('should return a valid Lettermint configuration', () => {
    expect(getMailConfig(lettermintEnv)).toEqual({
      transport: 'lettermint-api',
      from: 'noreply@example.com',
      lettermintApiToken: 'test-token',
    });
  });

  it('should trim Lettermint configuration values', () => {
    expect(
      getMailConfig({
        ...lettermintEnv,
        MAIL_TRANSPORT: ' lettermint-api ',
        MAIL_FROM: ' noreply@example.com ',
        LETTERMINT_API_TOKEN: ' test-token ',
      }),
    ).toEqual({
      transport: 'lettermint-api',
      from: 'noreply@example.com',
      lettermintApiToken: 'test-token',
    });
  });

  it('should reject an unsupported transport', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        MAIL_TRANSPORT: 'sendgrid',
      }),
    ).toThrow('MAIL_TRANSPORT must be either smtp or lettermint-api');
  });

  it('should reject a missing transport', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        MAIL_TRANSPORT: '',
      }),
    ).toThrow('MAIL_TRANSPORT must be either smtp or lettermint-api');
  });

  it('should reject a missing sender address', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        MAIL_FROM: '',
      }),
    ).toThrow('MAIL_FROM is not configured');
  });

  it('should reject a missing Lettermint token', () => {
    expect(() =>
      getMailConfig({
        ...lettermintEnv,
        LETTERMINT_API_TOKEN: '',
      }),
    ).toThrow('LETTERMINT_API_TOKEN is not configured');
  });

  it('should reject a missing SMTP host', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        SMTP_HOST: '',
      }),
    ).toThrow('SMTP_HOST is not configured');
  });

  it.each(['', 'abc', '0', '-1', '65536', '1.5'])(
    'should reject an invalid SMTP port: %s',
    (port) => {
      expect(() =>
        getMailConfig({
          ...smtpEnv,
          SMTP_PORT: port,
        }),
      ).toThrow('SMTP_PORT must be an integer between 1 and 65535');
    },
  );

  it('should reject an invalid SMTP secure value', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        SMTP_SECURE: 'yes',
      }),
    ).toThrow('SMTP_SECURE must be either "true" or "false"');
  });

  it('should reject SMTP authentication with a missing password', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        SMTP_PASSWORD: '',
      }),
    ).toThrow(
      'SMTP_USER and SMTP_PASSWORD must either both be set or both be empty.',
    );
  });

  it('should reject SMTP authentication with a missing username', () => {
    expect(() =>
      getMailConfig({
        ...smtpEnv,
        SMTP_USER: '',
      }),
    ).toThrow(
      'SMTP_USER and SMTP_PASSWORD must either both be set or both be empty.',
    );
  });
});
