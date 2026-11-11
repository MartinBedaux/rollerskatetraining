import {
  IsBoolean,
  IsDateString,
  IsDefined,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { EU_SHOE_SIZES, type ShoeSize } from '../constants/shoe-sizes.js';

export class CreateUserDto {
  @IsNotEmpty()
  @IsEmail()
  readonly email!: string;

  @IsNotEmpty()
  readonly password!: string;

  @IsNotEmpty()
  readonly firstName!: string;

  @IsNotEmpty()
  readonly lastName!: string;

  @IsOptional()
  readonly middleName?: string;

  @IsOptional()
  readonly nickName?: string;

  @IsOptional()
  readonly phoneNumber?: string;

  @IsOptional()
  @IsDateString()
  readonly birthDate?: Date;

  @IsBoolean()
  readonly hasOwnSkates!: boolean;

  @ValidateIf((user: CreateUserDto) => user.hasOwnSkates === false)
  @IsDefined()
  @IsIn(EU_SHOE_SIZES)
  readonly shoeSize?: ShoeSize;
}
