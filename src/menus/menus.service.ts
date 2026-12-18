import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/validation.js';
import { Menu, menus } from './menus.data.js';
import {
  CreateMenuDto,
  UpdateMenuDto,
} from './schemas/menu.schema.js';

type MenuFilter = {
  shop?: string;
  category?: string;
  maxPrice?: number;
};

@Injectable()
export class MenusService {
  private items: Menu[] = menus.map((menu) => ({ ...menu }));
  private nextId = 11;

  findAll(filter: MenuFilter, page: number, limit: number) {
    const filtered = this.items.filter(
      (menu) =>
        (!filter.shop ||
          menu.shop.toLowerCase() === filter.shop.toLowerCase()) &&
        (!filter.category || menu.category === filter.category) &&
        (filter.maxPrice === undefined || menu.price <= filter.maxPrice),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string): Menu[] {
    const k = keyword.toLowerCase();
    return this.items.filter(
      (menu) =>
        menu.name.toLowerCase().includes(k) ||
        menu.shop.toLowerCase().includes(k),
    );
  }

  findOne(id: number): Menu {
    const menu = this.items.find((item) => item.id === id);
    if (!menu) {
      throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }
    return menu;
  }

  create(input: CreateMenuDto): Menu {
    const menu: Menu = { id: this.nextId++, ...input };
    this.items.push(menu);
    return menu;
  }

  update(id: number, changes: UpdateMenuDto): Menu {
    const menu = this.findOne(id);
    Object.assign(menu, changes);
    return menu;
  }

  remove(id: number): void {
    const menu = this.findOne(id);
    this.items.splice(this.items.indexOf(menu), 1);
  }
}
