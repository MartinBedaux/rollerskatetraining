import { IsDateString, IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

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
  readonly middleName!: string;

  @IsOptional()
  readonly nickName!: string;

  @IsOptional()
  readonly phoneNumber!: string;

  @IsOptional()
  @IsDateString()
  readonly birthDate!: Date;
}
