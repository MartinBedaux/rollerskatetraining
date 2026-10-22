export enum Role {
  ADMIN = 'admin',
  TRAINER = 'trainer',
  USER = 'user',
  GUEST = 'guest',
}

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  middleName: string;
  nickName: string;
  phoneNumber: string | null;
  birthDate: string | null;
  emailVerified: boolean;
  role: Role;
  preferredLocale: string | null;
}
