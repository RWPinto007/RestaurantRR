import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { AuthUser, JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: { user: AuthUser }) {
    const user = await this.usersService.findById(req.user.id);
    if (!user) return { message: 'User not found' };
    return { id: String(user._id), email: user.email, name: user.name, role: user.role };
  }
}
