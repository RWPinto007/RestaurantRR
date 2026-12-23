import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export type AuthUser = {
  sub: string;
  id: string;
  email: string;
  role: string;
  name?: string;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const header = req.headers.authorization as string | undefined;
    const cookieToken = req.cookies?.access_token as string | undefined;
    const raw = header?.startsWith('Bearer ')
      ? header.slice(7)
      : cookieToken;

    if (!raw) {
      throw new UnauthorizedException('Authentication required');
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
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
