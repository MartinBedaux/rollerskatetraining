import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DEFAULT_LOCALE, type Locale } from '#app/config/i18n.config.js';
import { RegistrationSourceEntity } from './entities/registration-source.entity.js';
import { RegistrationSourceDto } from './dto/registration-source.dto.js';

@Injectable()
export class RegistrationSourceService {
  constructor(
    @InjectRepository(RegistrationSourceEntity)
    private readonly registrationSourceRepository: Repository<RegistrationSourceEntity>,
  ) {}

  async getActiveRegistrationSources(
    locale: Locale,
  ): Promise<RegistrationSourceDto[]> {
    const sources = await this.registrationSourceRepository
      .createQueryBuilder('registrationSource')
      .leftJoinAndSelect('registrationSource.translations', 'translation')
      .where('registrationSource.isActive = :isActive', {
        isActive: true,
      })
      .orderBy('registrationSource.isOther', 'ASC')
      .addOrderBy('registrationSource.sortOrder', 'ASC')
      .addOrderBy('registrationSource.id', 'ASC')
      .getMany();

    return sources.map((source) => {
      const translation =
        source.translations?.find((item) => item.locale === locale) ??
        source.translations?.find((item) => item.locale === DEFAULT_LOCALE);

      if (!translation) {
        throw new Error(
          `No default translation found for registration source ${source.id}`,
        );
      }

      return {
        id: source.id,
        name: translation.name,
        isOther: source.isOther,
      };
    });
  }
}
