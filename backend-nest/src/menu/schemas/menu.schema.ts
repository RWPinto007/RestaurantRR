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
  id: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop()
  image: string;

  @Prop({ default: MenuCategory.BURGERS, enum: MenuCategory })
  category: MenuCategory;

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
