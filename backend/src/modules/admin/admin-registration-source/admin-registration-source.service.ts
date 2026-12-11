import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { RegistrationSourceEntity } from '#app/modules/registration-source/entities/registration-source.entity.js';
import { RegistrationSourceTranslationEntity } from '#app/modules/registration-source/entities/registration-source-translation.entity.js';
import { CreateRegistrationSourceDto } from './dto/create-registration-source.dto.js';
import { UpdateRegistrationSourceDto } from './dto/update-registration-source.dto.js';
import { ActionResponse } from '#app/common/types/action-response.interface.js';

@Injectable()
export class AdminRegistrationSourceService {
  constructor(
    @InjectRepository(RegistrationSourceEntity)
    private readonly registrationSourceRepository: Repository<RegistrationSourceEntity>,

    @InjectRepository(RegistrationSourceTranslationEntity)
    private readonly translationRepository: Repository<RegistrationSourceTranslationEntity>,

    private readonly dataSource: DataSource,
  ) {}

  async getRegistrationSources(): Promise<RegistrationSourceEntity[]> {
    return this.registrationSourceRepository.find({
      relations: { translations: true },
      order: {
        isOther: 'ASC',
        sortOrder: 'ASC',
        id: 'ASC',
      },
    });
  }

  async getRegistrationSource(id: number): Promise<RegistrationSourceEntity> {
    const registrationSource = await this.registrationSourceRepository.findOne({
      where: { id },
      relations: { translations: true },
    });

    if (!registrationSource) {
      throw new NotFoundException(`Registration source ${id} not found`);
    }

    return registrationSource;
  }

  async createRegistrationSource(
    createDto: CreateRegistrationSourceDto,
  ): Promise<RegistrationSourceEntity> {
    if (!Object.keys(createDto.translations).length) {
      throw new BadRequestException('At least one translation is required');
    }

    const registrationSource = this.registrationSourceRepository.create({
      isActive: true,
      isOther: false,
      sortOrder: await this.getNextSortOrder(),
      translations: Object.entries(createDto.translations).map(
        ([locale, translation]) =>
          this.translationRepository.create({
            locale,
            name: translation.name.trim(),
          }),
      ),
    });

    if (
      registrationSource.translations.some((translation) => !translation.name)
    ) {
      throw new BadRequestException('Translation names cannot be empty');
    }

    const saved =
      await this.registrationSourceRepository.save(registrationSource);

    return this.getRegistrationSource(saved.id);
  }

  async updateRegistrationSource(
    id: number,
    updateDto: UpdateRegistrationSourceDto,
  ): Promise<RegistrationSourceEntity> {
    const registrationSource = await this.getRegistrationSource(id);

    if (updateDto.translations) {
      for (const [locale, translation] of Object.entries(
        updateDto.translations,
      )) {
        const name = translation.name.trim();

        if (!name) {
          throw new BadRequestException('Translation names cannot be empty');
        }

        const existing = registrationSource.translations.find(
          (item) => item.locale === locale,
        );

        if (existing) {
          existing.name = name;
        } else {
          registrationSource.translations.push(
            this.translationRepository.create({
              locale,
              name,
            }),
          );
        }
      }
    }

    await this.registrationSourceRepository.save(registrationSource);

    return this.getRegistrationSource(id);
  }

  async setRegistrationSourceActive(
    id: number,
    isActive: boolean,
  ): Promise<RegistrationSourceEntity> {
    const registrationSource = await this.getRegistrationSource(id);

    registrationSource.isActive = isActive;

    await this.registrationSourceRepository.save(registrationSource);

    return this.getRegistrationSource(id);
  }

  private async getNextSortOrder(): Promise<number> {
    const last = await this.registrationSourceRepository.findOne({
      where: {},
      order: { sortOrder: 'DESC' },
    });

    return (last?.sortOrder ?? -1) + 1;
  }

  async reorderRegistrationSources(ids: number[]): Promise<ActionResponse> {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(RegistrationSourceEntity);

      const allSources = await repository.find();

      if (allSources.length !== ids.length) {
        throw new BadRequestException(
          'The registration source list must contain all sources',
        );
      }

      if (new Set(ids).size !== ids.length) {
        throw new BadRequestException(
          'The registration source list contains duplicate IDs',
        );
      }

      const sources = await repository.findBy({
        id: In(ids),
      });

      if (sources.length !== ids.length) {
        throw new BadRequestException(
          'The registration source list contains invalid IDs',
        );
      }

      const sourcesById = new Map(sources.map((source) => [source.id, source]));

      const orderedSources = ids.map((id) => {
        const source = sourcesById.get(id);

        if (!source) {
          throw new BadRequestException(
            'The registration source list contains invalid IDs',
          );
        }

        return source;
      });

      const otherSource = orderedSources.find((source) => source.isOther);

      if (otherSource && ids.at(-1) !== otherSource.id) {
        throw new BadRequestException(
          'The special registration source must remain last',
        );
      }

      const regularSources = orderedSources.filter((source) => !source.isOther);

      regularSources.forEach((source, index) => {
        source.sortOrder = index;
      });

      if (otherSource) {
        otherSource.sortOrder = regularSources.length;
      }

      await repository.save(orderedSources);

      return {
        success: true,
        code: 'REGISTRATION_SOURCES_REORDERED',
        message: 'Registration sources reordered successfully.',
      };
    });
  }
}
