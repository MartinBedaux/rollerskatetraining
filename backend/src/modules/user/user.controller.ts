import {
  Body,
  Controller,
  Get,
  Headers,
  Ip,
  Patch,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from '#app/modules/user/dto/create-user.dto.js';
import { LoginUserDto } from '#app/modules/user/dto/login-user.dto.js';
import { User } from './decorators/user.decorator.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { UpdateUserDto } from '#app/modules/user/dto/update-user.dto.js';
import type { Request, Response } from 'express';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import type { UserType } from '#app/modules/user/types/user.types.js';
import { UpdatePreferredLocaleDto } from './dto/update-preferred-locale.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { Throttle } from '@nestjs/throttler';
import { RefreshSessionService } from './refresh-session/refresh-session.service.js';
import { getRefreshSessionTimeouts } from './refresh-session/refresh-session.config.js';

@Controller()
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly refreshSessionService: RefreshSessionService,
  ) {}

  @Post('users/register')
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<ActionResponse> {
    return this.userService.createUser(createUserDto);
  }

  @Post('users/login')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async loginUser(
    @Body('user') loginUserDto: LoginUserDto,
    @Res({ passthrough: true }) response: Response,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent?: string,
  ): Promise<ActionResponse> {
    const user = await this.userService.loginUser(loginUserDto);

    const token = this.userService.generateJwt(user);

    const { refreshToken } = await this.refreshSessionService.createSession(
      user.id,
      {
        ipAddress,
        userAgent,
      },
    );

    const isProduction = process.env.NODE_ENV === 'production';
    const cookieDomain = process.env.COOKIE_DOMAIN;

    response.cookie('access_token', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/',
      domain: cookieDomain,
      maxAge: 15 * 60 * 1000,
    });

    response.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      path: '/users',
      domain: cookieDomain,
      maxAge: getRefreshSessionTimeouts().idleTimeoutMs,
    });

    return { success: true };
  }

  @Post('users/refresh')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ActionResponse> {
    const cookies = request.cookies as Record<string, string | undefined>;
    const refreshToken = cookies.refresh_token ?? '';

    console.info('[AUTH_REFRESH] controller_started', {
      hasRefreshCookie: Boolean(refreshToken),
      origin: request.headers.origin ?? null,
    });

    try {
      const result =
        await this.refreshSessionService.rotateRefreshToken(refreshToken);

      console.info('[AUTH_REFRESH] token_rotation_succeeded');

      const user = await this.userService.getById(result.userId);
      const accessToken = this.userService.generateJwt(user);

      const isProduction = process.env.NODE_ENV === 'production';
      const cookieDomain = process.env.COOKIE_DOMAIN;

      response.cookie('access_token', accessToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/',
        domain: cookieDomain,
        maxAge: 15 * 60 * 1000,
      });

      response.cookie('refresh_token', result.refreshToken, {
        httpOnly: true,
        secure: isProduction,
        sameSite: 'lax',
        path: '/users',
        domain: cookieDomain,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      console.info('[AUTH_REFRESH] response_cookies_set', {
        isProduction,
        hasCookieDomain: Boolean(cookieDomain),
      });

      return { success: true };
    } catch (error) {
      console.error('[AUTH_REFRESH] controller_failed', {
        errorName: error instanceof Error ? error.name : 'UnknownError',
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      });

      throw error;
    }
  }

  @Post('users/logout')
  async logoutUser(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ActionResponse> {
    const cookies = request.cookies as Record<string, string | undefined>;
    const refreshToken = cookies.refresh_token ?? '';

    await this.refreshSessionService.revokeSessionByToken(refreshToken);

    const isProduction = process.env.NODE_ENV === 'production';
    const cookieDomain = process.env.COOKIE_DOMAIN;

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax' as const,
      domain: cookieDomain,
    };

    response.clearCookie('access_token', {
      ...cookieOptions,
      path: '/',
    });

    response.clearCookie('refresh_token', {
      ...cookieOptions,
      path: '/users',
    });

    return { success: true };
  }

  @Post('users/logout-all')
  @UseGuards(AuthGuard)
  async logoutAll(
    @User('id') userId: number,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ActionResponse> {
    await this.refreshSessionService.revokeAllUserSessions(userId);

    const isProduction = process.env.NODE_ENV === 'production';
    const cookieDomain = process.env.COOKIE_DOMAIN;

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax' as const,
      domain: cookieDomain,
    };

    response.clearCookie('access_token', {
      ...cookieOptions,
      path: '/',
    });

    response.clearCookie('refresh_token', {
      ...cookieOptions,
      path: '/users',
    });

    return { success: true };
  }

  @Post('users/verify-email')
  async verifyEmail(@Body('token') token: string): Promise<ActionResponse> {
    return this.userService.verifyEmail(token);
  }

  @Post('users/resend-verification-email')
  @UseGuards(AuthGuard)
  @Throttle({ default: { limit: 3, ttl: 900_000 } })
  async resendVerificationEmail(
    @User('id') userId: number,
  ): Promise<ActionResponse> {
    return this.userService.resendVerificationEmail(userId);
  }

  @Post('users/forgot-password')
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ActionResponse> {
    return this.userService.forgotPassword(forgotPasswordDto);
  }

  @Post('users/reset-password')
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<ActionResponse> {
    return this.userService.resetPassword(resetPasswordDto);
  }

  @Patch('users/change-password')
  @Throttle({ default: { limit: 5, ttl: 900_000 } })
  @UseGuards(AuthGuard)
  async changePassword(
    @User('id') userId: number,
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<ActionResponse> {
    return this.userService.changePassword(userId, changePasswordDto);
  }

  @Get('users')
  @UseGuards(AuthGuard)
  async getcurrentUser(@User('id') currentUserId: number): Promise<UserType> {
    return this.userService.mapToUserType(
      await this.userService.getById(currentUserId),
    );
  }

  @Put('users')
  @UseGuards(AuthGuard)
  async updateCurrentUser(
    @User('id') currentUserId: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ActionResponse> {
    await this.userService.updateUser(currentUserId, updateUserDto);
    return { success: true };
  }

  @Patch('users/preferred-locale')
  @UseGuards(AuthGuard)
  async updateCurrentUserPreferredLocale(
    @User('id') currentUserId: number,
    @Body() updatePreferredLocaleDto: UpdatePreferredLocaleDto,
  ): Promise<ActionResponse> {
    const result = await this.userService.updateCurrentUserPreferredLocale(
      currentUserId,
      updatePreferredLocaleDto.locale,
    );
    return result;
  }
}
