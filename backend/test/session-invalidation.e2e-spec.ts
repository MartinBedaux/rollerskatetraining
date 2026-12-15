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
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import type { Server } from 'node:http';

import { AuthMiddleware } from '#app/middlewares/auth.middleware.js';
import { UserController } from '#app/modules/user/user.controller.js';
import { UserService } from '#app/modules/user/user.service.js';
import { JWT_SECRET } from '#app/config/app.config.js';
import type { ExpressRequestInterface } from '#app/common/types/express-request.interface.js';
import type { Request, Response, NextFunction } from 'express';
import { RefreshSessionService } from '#app/modules/user/refresh-session/refresh-session.service.js';

describe('Session invalidation (e2e)', () => {
  let app: INestApplication;
  let httpServer: Server;

  type TestUser = {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    middleName: string | null;
    tokenVersion: number;
  };

  const user: TestUser = {
    id: 1,
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    middleName: null,
    tokenVersion: 0,
  };

  const userServiceMock = {
    loginUser: jest.fn<() => Promise<TestUser>>(),
    generateJwt: jest.fn<(user: TestUser) => string>(),
    getById: jest.fn<(id: number) => Promise<TestUser>>(),
    changePassword: jest.fn<() => Promise<{ success: boolean }>>(),
    mapToUserType: jest.fn<(user: TestUser) => { id: number }>(),
  };

  const refreshSessionServiceMock = {
    createSession: jest
      .fn<() => Promise<{ refreshToken: string }>>()
      .mockResolvedValue({ refreshToken: 'test-refresh-token' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    user.tokenVersion = 0;

    userServiceMock.loginUser.mockResolvedValue(user);

    userServiceMock.generateJwt.mockImplementation((currentUser) =>
      jwt.sign(
        {
          id: currentUser.id,
          tokenVersion: currentUser.tokenVersion,
        },
        JWT_SECRET,
      ),
    );

    userServiceMock.getById.mockImplementation(() => Promise.resolve(user));

    userServiceMock.changePassword.mockImplementation(() => {
      user.tokenVersion++;
      return Promise.resolve({ success: true });
    });

    userServiceMock.mapToUserType.mockImplementation((currentUser) => ({
      id: currentUser.id,
    }));

    const moduleFixture = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        AuthMiddleware,
        {
          provide: UserService,
          useValue: userServiceMock,
        },
        {
          provide: RefreshSessionService,
          useValue: refreshSessionServiceMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.use(cookieParser());

    const authMiddleware = moduleFixture.get(AuthMiddleware);

    app.use((req: Request, res: Response, next: NextFunction) => {
      void authMiddleware.use(req as ExpressRequestInterface, res, next);
    });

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

  it('should invalidate the old JWT after changing the password', async () => {
    // 1. Log in and receive the first JWT cookie.
    const loginResponse = await request(httpServer)
      .post('/users/login')
      .send({
        user: {
          email: 'test@example.com',
          password: 'current-test-password',
        },
      })
      .expect(201);

    const oldCookie = loginResponse.headers['set-cookie'];

    expect(oldCookie).toBeDefined();

    // 2. The original JWT should grant access.
    await request(httpServer)
      .get('/users')
      .set('Cookie', oldCookie)
      .expect(200);

    // 3. Change the password.
    await request(httpServer)
      .patch('/users/change-password')
      .set('Cookie', oldCookie)
      .send({
        currentPassword: 'current-test-password',
        newPassword: 'new-test-password-123',
      })
      .expect(200);

    expect(user.tokenVersion).toBe(1);

    // 4. The old JWT should no longer grant access.
    await request(httpServer)
      .get('/users')
      .set('Cookie', oldCookie)
      .expect(401);

    // 5. Log in again and receive a JWT with the new tokenVersion.
    const newLoginResponse = await request(httpServer)
      .post('/users/login')
      .send({
        user: {
          email: 'test@example.com',
          password: 'new-test-password-123',
        },
      })
      .expect(201);

    const newCookie = newLoginResponse.headers['set-cookie'];

    expect(newCookie).toBeDefined();

    // 6. The new JWT should grant access again.
    await request(httpServer)
      .get('/users')
      .set('Cookie', newCookie)
      .expect(200);
  });
});
