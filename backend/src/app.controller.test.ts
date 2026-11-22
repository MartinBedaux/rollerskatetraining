import { Controller, Get, InternalServerErrorException } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // Temporary endpoint for testing unexpected server errors.
  @Get('test-error')
  testError(): never {
    throw new InternalServerErrorException('Temporary logging test error');
  }
}
