import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { Menu, MenuDocument } from './schemas/menu.schema';

@Injectable()
export class MenuService {
  constructor(@InjectModel(Menu.name) private menuModel: Model<MenuDocument>) {}

  async create(data: Partial<Menu>) {
    const created = new this.menuModel(data);
    return created.save();
  }

  async findAll() {
    return this.menuModel.find().sort({ category: 1, name: 1 }).exec();
  }

  async findOne(id: string) {
    if (!isValidObjectId(id)) throw new NotFoundException('Menu item not found');
    const item = await this.menuModel.findById(id).exec();
    if (!item) throw new NotFoundException('Menu item not found');
    return item;
  }

  async findBySlug(slug: string) {
    const item = await this.menuModel.findOne({ slug }).exec();
    if (!item) throw new NotFoundException(`Menu item not found: ${slug}`);
    return item;
  }

  async update(id: string, data: Partial<Menu>) {
    const item = await this.menuModel.findByIdAndUpdate(id, data, { new: true }).exec();
    if (!item) throw new NotFoundException('Menu item not found');
    return item;
  }

  async remove(id: string) {
    const item = await this.menuModel.findByIdAndDelete(id).exec();
    if (!item) throw new NotFoundException('Menu item not found');
    return { deleted: true };
  }
}
