import { IsDateString, IsEmail } from 'class-validator';

export class UpdateUserDto {
  @IsEmail()
  readonly email: string;

  readonly password: string;

  readonly firstName: string;

  readonly lastName: string;

  readonly middleName: string;

  readonly nickName: string;

  readonly phoneNumber: string;

  @IsDateString()
  readonly birthDate: Date;
}
