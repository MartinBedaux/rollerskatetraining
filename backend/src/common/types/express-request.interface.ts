import type { Request } from 'express';
import type { UserEntity } from '#app/modules/user/entities/user.entity.js';

export interface ExpressRequestInterface extends Request {
  user?: UserEntity;
  cookies: {
    access_token?: string;
  };
}
