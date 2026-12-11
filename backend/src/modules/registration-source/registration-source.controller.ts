import { Controller, Get, Headers } from '@nestjs/common';
import { resolveLocale } from '#app/common/utils/resolve-locale.js';
import { RegistrationSourceService } from './registration-source.service.js';

@Controller('registration-sources')
export class RegistrationSourceController {
  constructor(
    private readonly registrationSourceService: RegistrationSourceService,
  ) {}

  @Get()
  getActiveRegistrationSources(
    @Headers('accept-language') acceptLanguage?: string,
  ) {
    const locale = resolveLocale(acceptLanguage);

    return this.registrationSourceService.getActiveRegistrationSources(locale);
  }
}
