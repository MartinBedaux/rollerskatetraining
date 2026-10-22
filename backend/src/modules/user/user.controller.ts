import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Put,
  Res,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { UserService } from './user.service.js';
import { CreateUserDto } from '#app/modules/user/dto/create-user.dto.js';
import { LoginUserDto } from '#app/modules/user/dto/login-user.dto.js';
import { User } from './decorators/user.decorator.js';
import { UserEntity } from './entities/user.entity.js';
import { AuthGuard } from '#app/guards/auth/auth.guard.js';
import { UpdateUserDto } from '#app/modules/user/dto/update-user.dto.js';
import type { Response } from 'express';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import type { ActionResponse } from '#app/types/action-response.interface.js';
import type { UserType } from '#app/types/user.types.js';
import { UpdatePreferredLocaleDto } from './dto/update-preferred-locale.dto.js';

@Controller()
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('users/register')
  @UsePipes(new ValidationPipe())
  async createUser(
    @Body('user') createUserDto: CreateUserDto,
  ): Promise<UserType> {
    const user = await this.userService.createUser(createUserDto);
    return this.userService.mapToUserType(user);
  }

  @Post('users/login')
  @UsePipes(new ValidationPipe())
  async loginUser(
    @Body('user') loginUserDto: LoginUserDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<ActionResponse> {
    const user = await this.userService.loginUser(loginUserDto);

    const token = this.userService.generateJwt(user);
    response.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return { success: true };
  }

  @Post('users/logout')
  logoutUser(@Res({ passthrough: true }) response: Response): ActionResponse {
    response.clearCookie('access_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return { success: true };
  }

  @Post('users/verify-email')
  async verifyEmail(@Body('token') token: string): Promise<ActionResponse> {
    return this.userService.verifyEmail(token);
  }

  @Post('users/resend-verification-email')
  @UseGuards(AuthGuard)
  async resendVerificationEmail(
    @User('id') userId: number,
  ): Promise<ActionResponse> {
    return this.userService.resendVerificationEmail(userId);
  }

  @Post('users/forgot-password')
  @UsePipes(new ValidationPipe())
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ActionResponse> {
    return this.userService.forgotPassword(forgotPasswordDto);
  }

  @Post('users/reset-password')
  @UsePipes(new ValidationPipe())
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ): Promise<ActionResponse> {
    return this.userService.resetPassword(resetPasswordDto);
  }

  @Get('users')
  @UseGuards(AuthGuard)
  getcurrentUser(@User() user: UserEntity): UserType {
    return this.userService.mapToUserType(user);
  }

  @Put('users')
  @UseGuards(AuthGuard)
  async updateCurrentUser(
    @User('id') currentUserId: number,
    @Body('user') updateUserDto: UpdateUserDto,
  ): Promise<UserType> {
    const user = await this.userService.updateUser(
      currentUserId,
      updateUserDto,
    );
    return this.userService.mapToUserType(user);
  }

  @Patch('users/preferred-locale')
  @UseGuards(AuthGuard)
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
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
