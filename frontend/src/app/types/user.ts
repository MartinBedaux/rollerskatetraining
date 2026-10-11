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
}