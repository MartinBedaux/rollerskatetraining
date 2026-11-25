import { IsArray, IsInt, ArrayUnique } from 'class-validator';

export class ReorderShopPackagesDto {
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  ids!: number[];
}
