import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtPayload, verify } from 'jsonwebtoken';

export interface AuthUser {
  id: string;
  email: string;
  role: string;
}

function secret() {
  return process.env.JWT_SECRET || 'dev_secret';
}

function readUser(header?: string): AuthUser | null {
  if (!header) return null;
  if (!header.startsWith('Bearer ')) {
    throw new UnauthorizedException('Sign in to continue');
  }
  try {
    const payload = verify(header.slice(7), secret()) as JwtPayload & AuthUser;
    if (!payload || typeof payload === 'string' || !payload.id) {
      throw new UnauthorizedException('Invalid token');
    }
    return { id: String(payload.id), email: String(payload.email), role: String(payload.role) };
  } catch (error) {
    if (error instanceof UnauthorizedException) throw error;
    throw new UnauthorizedException('Invalid token');
  }
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const user = readUser(req.headers.authorization);
    if (!user) throw new UnauthorizedException('Sign in to continue');
    req.user = user;
    return true;
  }
}

@Injectable()
export class OptionalJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    try {
      req.user = readUser(req.headers.authorization) ?? undefined;
    } catch {
      req.user = undefined;
    }
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    if (req.user?.role !== 'admin') {
      throw new ForbiddenException('Kitchen staff only');
    }
    return true;
  }
}
