import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type MenuDocument = Menu & Document;

export enum MenuCategory {
  BURGERS = 'burgers',
  SIDES = 'sides',
  DRINKS = 'drinks',
  DESSERTS = 'desserts',
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})
export class Menu {
  @Prop({ required: true, unique: true })
  slug: string;

  @Prop({ required: true })
  name: string;

  @Prop({ trim: true })
  description: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop()
  image: string;

  @Prop({ required: true, enum: ['burgers', 'sides', 'drinks'] })
  category: 'burgers' | 'sides' | 'drinks';

  @Prop({ default: true })
  available: boolean;

  @Prop({ default: false })
  featured: boolean;

  @Prop({ default: false })
  vegetarian: boolean;

  @Prop({ default: false })
  spicy: boolean;
}

export const MenuSchema = SchemaFactory.createForClass(Menu);

MenuSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

MenuSchema.set('toJSON', { virtuals: true });
MenuSchema.set('toObject', { virtuals: true });
