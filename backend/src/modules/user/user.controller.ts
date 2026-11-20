import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Put,
  Res,
  UseGuards,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from '#app/modules/user/dto/create-user.dto.js';
import { LoginUserDto } from '#app/modules/user/dto/login-user.dto.js';
import { User } from './decorators/user.decorator.js';
import { AuthGuard } from '#app/guards/auth.guard.js';
import { UpdateUserDto } from '#app/modules/user/dto/update-user.dto.js';
import type { Response } from 'express';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import type { UserType } from '#app/modules/user/types/user.types.js';
import { UpdatePreferredLocaleDto } from './dto/update-preferred-locale.dto.js';
import { ChangePasswordDto } from './dto/change-password.dto.js';
import { Throttle } from '@nestjs/throttler';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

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
  ): Promise<ActionResponse> {
    const user = await this.userService.loginUser(loginUserDto);

    const token = this.userService.generateJwt(user);
    response.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'lax',
      domain:
        process.env.NODE_ENV === 'production'
          ? '.rollerskatetraining.nl'
          : undefined,
      path: '/',
    });

    return { success: true };
  }

  @Post('users/logout')
  logoutUser(@Res({ passthrough: true }) response: Response): ActionResponse {
    response.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'lax',
      domain:
        process.env.NODE_ENV === 'production'
          ? '.rollerskatetraining.nl'
          : undefined,
      path: '/',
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
