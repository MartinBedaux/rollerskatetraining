import {
  IsBoolean,
  IsDateString,
  IsDefined,
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { EU_SHOE_SIZES, type ShoeSize } from '../constants/shoe-sizes.js';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail()
  readonly email!: string;

  @IsString()
  @IsNotEmpty()
  readonly password!: string;

  @IsString()
  @IsNotEmpty()
  readonly firstName!: string;

  @IsString()
  @IsNotEmpty()
  readonly lastName!: string;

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

  @IsDefined()
  @IsInt()
  @Min(1)
  readonly registrationSourceId!: number;

  @IsOptional()
  @IsString()
  registrationSourceOther?: string;

  @IsBoolean()
  readonly hasOwnSkates!: boolean;

  @ValidateIf((user: CreateUserDto) => user.hasOwnSkates === false)
  @IsDefined()
  @IsIn(EU_SHOE_SIZES)
  readonly shoeSize?: ShoeSize;
}
