import 'dotenv/config';

import { getJwtSecret } from './jwt.config.js';
import { getLessonTimezone } from './lesson.config.js';
import { getCookieDomain } from './cookie.config.js';
import { getAppName } from './app-name.config.js';
import { getFrontendUrl } from './frontend.config.js';
import { getPaymentProvider } from './payment.config.js';
import { getStripeConfig } from './stripe.config.js';
import {
  getRefreshSessionTimeouts,
  getRefreshTokenEncryptionKey,
} from './refresh-session.config.js';
import { getMailConfig } from './mail.config.js';
import { getPort } from './port.config.js';

export const JWT_SECRET = getJwtSecret();
export const LESSON_TIMEZONE = getLessonTimezone();
export const COOKIE_DOMAIN = getCookieDomain();
export const APP_NAME = getAppName();
export const FRONTEND_URL = getFrontendUrl();
export const PAYMENT_PROVIDER = getPaymentProvider();
export const STRIPE_CONFIG = getStripeConfig(PAYMENT_PROVIDER);
export const REFRESH_TOKEN_ENCRYPTION_KEY = getRefreshTokenEncryptionKey();
export const REFRESH_SESSION_TIMEOUTS = getRefreshSessionTimeouts();
export const MAIL_CONFIG = getMailConfig();
export const PORT = getPort();
