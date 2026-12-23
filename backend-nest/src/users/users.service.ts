import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument, UserRole } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async createUser(data: CreateUserDto & { role?: UserRole }): Promise<UserDocument> {
    const email = data.email.toLowerCase().trim();
    const exists = await this.userModel.findOne({ email });
    if (exists) {
      throw new BadRequestException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const newUser = new this.userModel({
      name: data.name.trim(),
      email,
      password: hashedPassword,
      phone: data.phone,
      role: data.role || UserRole.USER,
    });
    return newUser.save();
  }

  async findByEmail(email: string, withPassword = false) {
    const query = this.userModel.findOne({ email: email.toLowerCase().trim() });
    if (withPassword) {
      query.select('+password');
    }
    return query.exec();
  }

  async findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const update: Record<string, unknown> = {};
    if (dto.name) update.name = dto.name.trim();
    if (dto.phone !== undefined) update.phone = dto.phone;
    if (dto.address || dto.city || dto.zipCode) {
      update.defaultAddress = {
        address: dto.address,
        city: dto.city,
        zipCode: dto.zipCode,
      };
    }

    const updated = await this.userModel
      .findByIdAndUpdate(userId, update, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('User not found');
    }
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
