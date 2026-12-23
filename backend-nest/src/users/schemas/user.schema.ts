import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Schema({
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (_doc, ret) => {
      const sanitized = ret as unknown as Record<string, unknown>;
      delete sanitized.password;
      delete sanitized.__v;
      return sanitized;
    },
  },
  toObject: { virtuals: true },
})
export class User {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({
    type: {
      address: String,
      city: String,
      zipCode: String,
    },
    default: undefined,
  })
  defaultAddress?: {
    address?: string;
    city?: string;
    zipCode?: string;
  };

  @Prop({ default: UserRole.USER, enum: UserRole })
  role: UserRole;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

// Ensure virtual fields are included when converting to JSON or objects
UserSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    const safe = ret as { password?: string };
    delete safe.password;
    return ret;
  },
});
UserSchema.set('toObject', {
  virtuals: true,
});
