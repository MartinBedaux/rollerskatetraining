import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { EU_SHOE_SIZES, type ShoeSize } from '../constants/shoe-sizes.js';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @IsEmail()
  readonly email?: string;

  @IsOptional()
  @IsString()
  readonly firstName?: string;

  @IsOptional()
  @IsString()
  readonly lastName?: string;

  @IsOptional()
  @IsString()
  readonly middleName?: string;

  @IsOptional()
  @IsString()
  readonly nickName?: string;

  @IsOptional()
  @IsString()
  readonly phoneNumber?: string;

  @IsOptional()
  @IsDateString()
  readonly birthDate?: Date;

  @IsOptional()
  @IsBoolean()
  readonly hasOwnSkates?: boolean;

  @ValidateIf(
    (user: UpdateUserDto) =>
      user.hasOwnSkates === false || user.shoeSize !== undefined,
  )
  @IsIn(EU_SHOE_SIZES)
  readonly shoeSize?: ShoeSize;
}
