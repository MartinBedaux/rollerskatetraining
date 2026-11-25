import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShopPackageEntity } from './entities/shop-package.entity.js';

@Injectable()
export class ShopService {
  constructor(
    @InjectRepository(ShopPackageEntity)
    private readonly shopPackageRepository: Repository<ShopPackageEntity>,
  ) {}

  async getAvailablePackages(): Promise<ShopPackageEntity[]> {
    const now = new Date();

    return this.shopPackageRepository
      .createQueryBuilder('shopPackage')
      .leftJoinAndSelect('shopPackage.translations', 'translation')
      .where('shopPackage.isActive = :isActive', { isActive: true })
      .andWhere(
        '(shopPackage.startsAt IS NULL OR shopPackage.startsAt <= :now)',
        { now },
      )
      .andWhere('(shopPackage.endsAt IS NULL OR shopPackage.endsAt >= :now)', {
        now,
      })
      .orderBy('shopPackage.sortOrder', 'ASC')
      .addOrderBy('shopPackage.priceInCents', 'ASC')
      .getMany();
  }

  async getAvailablePackage(id: number): Promise<ShopPackageEntity | null> {
    const now = new Date();

    return this.shopPackageRepository
      .createQueryBuilder('shopPackage')
      .leftJoinAndSelect('shopPackage.translations', 'translation')
      .where('shopPackage.id = :id', { id })
      .andWhere('shopPackage.isActive = :isActive', { isActive: true })
      .andWhere(
        '(shopPackage.startsAt IS NULL OR shopPackage.startsAt <= :now)',
        { now },
      )
      .andWhere('(shopPackage.endsAt IS NULL OR shopPackage.endsAt >= :now)', {
        now,
      })
      .getOne();
  }
}
