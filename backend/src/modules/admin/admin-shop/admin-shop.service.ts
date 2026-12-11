import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { ShopPackageEntity } from '#app/modules/shop/entities/shop-package.entity.js';
import { ShopPackageTranslationEntity } from '#app/modules/shop/entities/shop-package-translation.entity.js';
import { CreateShopPackageDto } from './dto/create-shop-package.dto.js';
import { UpdateShopPackageDto } from './dto/update-shop-package.dto.js';
import type { ActionResponse } from '#app/common/types/action-response.interface.js';
import { AdminShopPackageResponseDto } from './dto/admin-shop-package-response.dto.js';
import { mapToAdminShopPackageResponseDto } from './mappers/admin-shop-package.mapper.js';

@Injectable()
export class AdminShopService {
  constructor(
    @InjectRepository(ShopPackageEntity)
    private readonly shopPackageRepository: Repository<ShopPackageEntity>,

    @InjectRepository(ShopPackageTranslationEntity)
    private readonly translationRepository: Repository<ShopPackageTranslationEntity>,

    private readonly dataSource: DataSource,
  ) {}

  async getPackages(): Promise<AdminShopPackageResponseDto[]> {
    const packages = await this.shopPackageRepository.find({
      relations: { translations: true },
      order: {
        sortOrder: 'ASC',
      },
    });

    return packages.map(mapToAdminShopPackageResponseDto);
  }

  async getPackage(id: number): Promise<AdminShopPackageResponseDto> {
    const packge = await this.getPackageById(id);

    return mapToAdminShopPackageResponseDto(packge);
  }

  async createPackage(
    createShopPackageDto: CreateShopPackageDto,
  ): Promise<AdminShopPackageResponseDto> {
    this.validateDateRange(
      createShopPackageDto.startsAt,
      createShopPackageDto.endsAt,
    );

    const { translations, ...packageData } = createShopPackageDto;

    const shopPackage = this.shopPackageRepository.create({
      ...packageData,
      startsAt: createShopPackageDto.startsAt
        ? new Date(createShopPackageDto.startsAt)
        : null,
      endsAt: createShopPackageDto.endsAt
        ? new Date(createShopPackageDto.endsAt)
        : null,
    });

    shopPackage.translations = Object.entries(translations).map(
      ([locale, translation]) =>
        this.translationRepository.create({
          locale,
          title: translation.title,
          description: translation.description ?? null,
        }),
    );

    // Save the package and its translations
    const savedShopPackage = await this.shopPackageRepository.save(shopPackage);

    // Reload to make sure the reponse contains the saved translations
    const packageWithTranslations =
      await this.shopPackageRepository.findOneOrFail({
        where: { id: savedShopPackage.id },
        relations: { translations: true },
      });

    return mapToAdminShopPackageResponseDto(packageWithTranslations);
  }

  async updatePackage(
    id: number,
    updateShopPackageDto: UpdateShopPackageDto,
  ): Promise<ActionResponse> {
    const shopPackage = await this.getPackageById(id);

    const { translations, startsAt, endsAt, ...packageData } =
      updateShopPackageDto;

    const nextStartsAt =
      startsAt === undefined
        ? shopPackage.startsAt
        : startsAt
          ? new Date(startsAt)
          : null;

    const nextEndsAt =
      endsAt === undefined
        ? shopPackage.endsAt
        : endsAt
          ? new Date(endsAt)
          : null;

    this.validateDateRange(nextStartsAt, nextEndsAt);

    Object.assign(shopPackage, packageData, {
      startsAt: nextStartsAt,
      endsAt: nextEndsAt,
    });

    if (translations) {
      for (const [locale, translation] of Object.entries(translations)) {
        const existing = shopPackage.translations.find(
          (item) => item.locale === locale,
        );

        if (existing) {
          existing.title = translation.title;
          existing.description = translation.description ?? null;
        } else {
          shopPackage.translations.push(
            this.translationRepository.create({
              locale,
              title: translation.title,
              description: translation.description ?? null,
            }),
          );
        }
      }
    }

    await this.shopPackageRepository.save(shopPackage);

    return {
      success: true,
      code: 'SHOP_PACKAGE_UPDATED',
      message: 'Shop package updated successfully.',
    };
  }

  async setPackageActive(
    id: number,
    isActive: boolean,
  ): Promise<ActionResponse> {
    const shopPackage = await this.getPackageById(id);

    shopPackage.isActive = isActive;

    await this.shopPackageRepository.save(shopPackage);

    return {
      success: true,
      code: 'SHOP_PACKAGE_ACTIVE_STATUS_UPDATED',
      message: isActive
        ? 'Shop package activated successfully.'
        : 'Shop package deactivated successfully.',
    };
  }

  async reorderPackages(ids: number[]): Promise<ActionResponse> {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(ShopPackageEntity);

      const allPackages = await repository.find();

      if (allPackages.length !== ids.length) {
        throw new BadRequestException(
          'The package list must contain all packages',
        );
      }

      const packages = await repository.findBy({
        id: In(ids),
      });

      if (packages.length !== ids.length) {
        throw new BadRequestException('The package list contains invalid IDs');
      }

      const packagesById = new Map(
        packages.map((shopPackage) => [shopPackage.id, shopPackage]),
      );

      const orderedPackages = ids.map((id) => {
        const shopPackage = packagesById.get(id);

        if (!shopPackage) {
          throw new BadRequestException(
            'The package list contains invalid IDs',
          );
        }

        return shopPackage;
      });

      orderedPackages.forEach((shopPackage, index) => {
        shopPackage.sortOrder = index;
      });

      await repository.save(orderedPackages);

      return {
        success: true,
        code: 'SHOP_PACKAGES_REORDERED',
        message: 'Shop packages reordered successfully.',
      };
    });
  }

  private async getPackageById(id: number): Promise<ShopPackageEntity> {
    const shopPackage = await this.shopPackageRepository.findOne({
      where: { id },
      relations: { translations: true },
    });

    if (!shopPackage) {
      throw new NotFoundException(`Shop package ${id} not found`);
    }

    return shopPackage;
  }

  private validateDateRange(
    startsAt?: string | Date | null,
    endsAt?: string | Date | null,
  ): void {
    if (startsAt && endsAt && new Date(startsAt) > new Date(endsAt)) {
      throw new BadRequestException(
        'The end date must be after the start date',
      );
    }
  }
}
