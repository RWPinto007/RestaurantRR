import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Menu, MenuDocument } from './schemas/menu.schema';

@Injectable()
export class MenuService {
  constructor(@InjectModel(Menu.name) private menuModel: Model<MenuDocument>) {}

  async create(data: Partial<Menu>) {
    const created = new this.menuModel(data);
    return created.save();
  }

  async findAll(includeUnavailable = false) {
    const filter = includeUnavailable ? {} : { available: true };
    return this.menuModel.find(filter).sort({ category: 1, title: 1 }).exec();
  }

  async findFeatured() {
    return this.menuModel
      .find({ available: true, featured: true })
      .sort({ title: 1 })
      .exec();
  }

  async findByIds(ids: string[]) {
    return this.menuModel.find({ _id: { $in: ids } }).exec();
  }

  async findOne(id: string) {
    const item = await this.menuModel.findById(id).exec();
    if (!item) {
      throw new NotFoundException('Menu item not found');
    }
    return item;
  }

  async update(id: string, data: Partial<Menu>) {
    const updated = await this.menuModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('Menu item not found');
    }
    return updated;
  }

  async remove(id: string) {
    const deleted = await this.menuModel.findByIdAndDelete(id).exec();
    if (!deleted) {
      throw new NotFoundException('Menu item not found');
    }
    return { deleted: true };
  }

  async count() {
    return this.menuModel.countDocuments().exec();
  }
}
