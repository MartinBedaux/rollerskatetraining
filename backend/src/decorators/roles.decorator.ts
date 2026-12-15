import { SetMetadata } from '@nestjs/common';
import type { Role } from '#app/enums/role.enum.js';

export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
