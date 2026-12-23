import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(body: { email: string; password: string }) {
    const user = await this.usersService.findByEmail(body.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const passwordValid = await bcrypt.compare(body.password, user.password);
    if (!passwordValid) throw new UnauthorizedException('Invalid credentials');

    return this.session(String(user._id), user.email, user.name, user.role);
  }

  async register(body: { name: string; email: string; password: string }) {
    const existing = await this.usersService.findByEmail(body.email);
    if (existing) throw new BadRequestException('Email already exists');

    const user = await this.usersService.createUser({
      name: body.name,
      email: body.email,
      password: body.password,
    });

    return this.session(String(user._id), user.email, user.name, user.role);
  }

  private session(id: string, email: string, name: string, role: string) {
    const user = { id, email, name, role };
    return {
      access_token: this.jwtService.sign(user),
      user,
    };
  }
}
