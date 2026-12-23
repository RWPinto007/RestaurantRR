import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthUser } from './jwt-auth.guard';

@Injectable()
export class OptionalJwtGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const header = req.headers.authorization as string | undefined;
    const raw = header?.startsWith('Bearer ') ? header.slice(7) : undefined;
    if (!raw) {
      return true;
    }

    try {
      const payload = this.jwtService.verify<AuthUser>(raw, {
        secret: this.configService.get<string>('JWT_SECRET') || 'dev_secret',
      });
      req.user = {
        ...payload,
        id: payload.sub || payload.id,
        sub: payload.sub || payload.id,
      };
    } catch {
      req.user = undefined;
    }
    return true;
  }
}
