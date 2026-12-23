import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtAuthModule } from './jwt-auth.module';

@Module({
  imports: [UsersModule, JwtAuthModule],
  providers: [AuthService],
  controllers: [AuthController],
  exports: [AuthService, JwtAuthModule],
})
export class AuthModule {}
