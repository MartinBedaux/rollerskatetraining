import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { map, Observable } from 'rxjs';

@Injectable()
export class UserdataInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        if (Array.isArray(data)) {
          return data.map(user => this.transformUser(user));
        }

        if (data) {
          return this.transformUser(data);
        }
        return data;
      }),
    );
  }

  private transformUser(data: any): any {
    const { password, ...user } = data.user;
    return { user };
  }
}
