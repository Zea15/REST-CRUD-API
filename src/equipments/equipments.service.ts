import { Injectable, NotFoundException } from '@nestjs/common';
import { paginate } from '../common/validation.js';
import { Equipment, equipments } from './equipments.data.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

type EquipmentFilter = {
  type?: string;
  status?: string;
};

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = equipments.map((equipment) => ({ ...equipment }));
  private nextId = 11;

  findAll(filter: EquipmentFilter, page: number, limit: number) {
    const filtered = this.items.filter(
      (equipment) =>
        (!filter.type || equipment.type === filter.type) &&
        (!filter.status || equipment.status === filter.status),
    );
    return paginate(filtered, page, limit);
  }

  search(keyword: string): Equipment[] {
    const k = keyword.toLowerCase();
    return this.items.filter((equipment) =>
      equipment.name.toLowerCase().includes(k),
    );
  }

  findOne(id: number): Equipment {
    const equipment = this.items.find((item) => item.id === id);
    if (!equipment) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }
    return equipment;
  }

  create(input: CreateEquipmentDto): Equipment {
    const equipment: Equipment = { id: this.nextId++, ...input };
    this.items.push(equipment);
    return equipment;
  }

  update(id: number, changes: UpdateEquipmentDto): Equipment {
    const equipment = this.findOne(id);
    Object.assign(equipment, changes);
    return equipment;
  }

  remove(id: number): void {
    const equipment = this.findOne(id);
    this.items.splice(this.items.indexOf(equipment), 1);
  }
}
