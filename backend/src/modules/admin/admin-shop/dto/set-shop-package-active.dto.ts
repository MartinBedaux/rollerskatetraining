import { IsBoolean } from 'class-validator';

export class SetShopPackageActiveDto {
  @IsBoolean()
  isActive!: boolean;
}
