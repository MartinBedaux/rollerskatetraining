import { Role } from '#app/enums/role.enum.js';

export type UserType = {
  id: number;
  email: string;
  image: string;
  firstName: string;
  lastName: string;
  middleName: string;
  nickName: string;
  phoneNumber: string | null;
  birthDate: Date | null;
  role: Role;
  emailVerified: boolean;
};
