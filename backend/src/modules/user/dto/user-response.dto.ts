import type { Role } from '#app/enums/role.enum.js';

export class UserResponseDto {
  readonly id!: number;
  readonly email!: string;
  readonly firstName!: string;
  readonly lastName!: string;
  readonly middleName!: string;
  readonly nickName!: string;
  readonly phoneNumber!: string | null;
  readonly birthDate!: Date | null;
  readonly emailVerified!: boolean;
  readonly role!: Role;
}
