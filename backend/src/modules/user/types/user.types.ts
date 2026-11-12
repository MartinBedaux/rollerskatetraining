import type { Role } from '#app/enums/role.enum.js';
import type { ShoeSize } from '#app/modules/user/constants/shoe-sizes.js';
import type { Locale } from '../../../common/types/locale.types.js';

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
  hasOwnSkates: boolean;
  shoeSize: ShoeSize | null;
  role: Role;
  emailVerified: boolean;
  preferredLocale: Locale | null;
};
