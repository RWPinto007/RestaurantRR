import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async createUser(data: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
  }): Promise<UserDocument> {
    const email = data.email.trim().toLowerCase();
    const exists = await this.userModel.findOne({ email });
    if (exists) throw new BadRequestException('Email already exists');

    const password = await bcrypt.hash(data.password, 10);
    return new this.userModel({
      name: data.name.trim(),
      email,
      password,
      role: data.role ?? UserRole.USER,
    }).save();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.trim().toLowerCase() }).select('+password').exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  async updatePassword(userId: string, newPassword: string): Promise<UserDocument> {
    const password = await bcrypt.hash(newPassword, 10);
    const updated = await this.userModel.findByIdAndUpdate(userId, { password }, { new: true });
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }

  toPublic(user: UserDocument) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      defaultAddress: user.defaultAddress,
    };
  }
}
