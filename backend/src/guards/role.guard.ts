import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExpressRequestInterface } from '#app/common/types/express-request.interface.js';
import { Role } from '#app/enums/role.enum.js';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context
      .switchToHttp()
      .getRequest<ExpressRequestInterface>();

    const user = request.user;

    if (!user || !requiredRoles?.length || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException('Access denied for non-admin users');
    }

    return true;
  }
}
