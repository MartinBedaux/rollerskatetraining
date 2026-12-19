import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { APP_GUARD, HttpAdapterHost } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import type { Server } from 'node:http';

import { UserController } from '#app/modules/user/user.controller.js';
import { UserService } from '#app/modules/user/user.service.js';
import { RefreshSessionService } from '#app/modules/user/refresh-session/refresh-session.service.js';
import { getClientIp } from '#app/common/utils/get-client-ip.js';

import { AllExceptionsFilter } from '#app/common/filters/all-exceptions.filter.js';
import { PinoLogger } from 'nestjs-pino';

describe('Rate limiting (e2e)', () => {
  let app: INestApplication;
  let httpServer: Server;

  const pinoLoggerMock = {
    error: jest.fn(),
  };

  const userServiceMock = {
    loginUser: jest.fn<() => Promise<{ id: number }>>().mockResolvedValue({
      id: 1,
    }),
    generateJwt: jest.fn<() => string>().mockReturnValue('test-token'),
    verifyEmail: jest
      .fn<() => Promise<{ success: boolean }>>()
      .mockResolvedValue({ success: true }),
  };

  const refreshSessionServiceMock = {
    createSession: jest
      .fn<() => Promise<{ refreshToken: string }>>()
      .mockResolvedValue({ refreshToken: 'test-refresh-token' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const moduleFixture = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60_000,
            limit: 10,
            getTracker: (req: Record<string, any>) => getClientIp(req),
          },
        ]),
      ],
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: userServiceMock,
        },
        {
          provide: APP_GUARD,
          useClass: ThrottlerGuard,
        },
        {
          provide: RefreshSessionService,
          useValue: refreshSessionServiceMock,
        },
        {
          provide: PinoLogger,
          useValue: pinoLoggerMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication({
      logger: false,
    });

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    app.useGlobalFilters(
      new AllExceptionsFilter(app.get(HttpAdapterHost), app.get(PinoLogger)),
    );

    await app.init();

    httpServer = app.getHttpServer() as Server;
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('POST /users/login', () => {
    it('should allow five requests and reject the sixth', async () => {
      for (let i = 0; i < 5; i++) {
        await request(httpServer)
          .post('/users/login')
          .set('x-real-ip', '203.0.113.10')
          .send({
            user: {
              email: 'test@example.com',
              password: 'test-password',
            },
          })
          .expect(201);
      }

      await request(httpServer)
        .post('/users/login')
        .set('x-real-ip', '203.0.113.10')
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(429);

      expect(pinoLoggerMock.error).not.toHaveBeenCalled();
    });

    it('should return 503 and log the exception when X-Real-IP is missing', async () => {
      await request(httpServer)
        .post('/users/login')
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(503);

      expect(pinoLoggerMock.error).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 503,
        }),
        'An unexpected server error occurred',
      );
    });

    it('should return 503 and log the exception when X-Real-IP is empty', async () => {
      await request(httpServer)
        .post('/users/login')
        .set('x-real-ip', ' ')
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(503);

      expect(pinoLoggerMock.error).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 503,
        }),
        'An unexpected server error occurred',
      );
    });

    it('should track rate limits separately for different IP addresses', async () => {
      // First IP address uses its entire rate limit.
      for (let i = 0; i < 5; i++) {
        await request(httpServer)
          .post('/users/login')
          .set('x-real-ip', '203.0.113.10')
          .send({
            user: {
              email: 'test@example.com',
              password: 'test-password',
            },
          })
          .expect(201);
      }

      // The first IP address is now rate-limited.
      await request(httpServer)
        .post('/users/login')
        .set('x-real-ip', '203.0.113.10')
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(429);

      // A different IP address has its own rate limit.
      await request(httpServer)
        .post('/users/login')
        .set('x-real-ip', '203.0.113.11')
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(201);
    });

    it('should return 500 and log unexpected exceptions', async () => {
      userServiceMock.loginUser.mockRejectedValueOnce(
        new Error('Unexpected test error'),
      );

      await request(httpServer)
        .post('/users/login')
        .set('x-real-ip', '203.0.113.12')
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(500);

      expect(pinoLoggerMock.error).toHaveBeenCalledWith(
        expect.objectContaining({
          statusCode: 500,
        }),
        'An unexpected server error occurred',
      );

      expect(pinoLoggerMock.error).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /users/verify-email', () => {
    it('should allow ten requests and reject the eleventh', async () => {
      for (let i = 0; i < 10; i++) {
        await request(httpServer)
          .post('/users/verify-email')
          .set('x-real-ip', '203.0.113.10')
          .send({ token: 'test-token' })
          .expect(201);
      }

      await request(httpServer)
        .post('/users/verify-email')
        .set('x-real-ip', '203.0.113.10')
        .send({ token: 'test-token' })
        .expect(429);
    });

    expect(pinoLoggerMock.error).not.toHaveBeenCalled();
  });
});
