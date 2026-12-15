import { afterEach, beforeEach, describe, it, jest } from '@jest/globals';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';
import type { Server } from 'node:http';

import { UserController } from '#app/modules/user/user.controller.js';
import { UserService } from '#app/modules/user/user.service.js';
import { RefreshSessionService } from '#app/modules/user/refresh-session/refresh-session.service.js';

describe('Rate limiting (e2e)', () => {
  let app: INestApplication;
  let httpServer: Server;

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
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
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
        .send({
          user: {
            email: 'test@example.com',
            password: 'test-password',
          },
        })
        .expect(429);
    });
  });

  describe('POST /users/verify-email', () => {
    it('should allow ten requests and reject the eleventh', async () => {
      for (let i = 0; i < 10; i++) {
        await request(httpServer)
          .post('/users/verify-email')
          .send({ token: 'test-token' })
          .expect(201);
      }

      await request(httpServer)
        .post('/users/verify-email')
        .send({ token: 'test-token' })
        .expect(429);
    });
  });
});
