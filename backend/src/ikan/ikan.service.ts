import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { IkanEntity, KategoriIkan } from './ikan.entity';
import { IKAN_SEED } from './ikan.seed';
import { CreateIkanDto } from './dto/create-ikan.dto';
import { UpdateIkanDto } from './dto/update-ikan.dto';

@Injectable()
export class IkanService {
  private items: IkanEntity[] = [...IKAN_SEED];
  private nextId = IKAN_SEED.length + 1;

  findAll(kategori?: string): IkanEntity[] {
    if (!kategori) return this.items;
    return this.items.filter((item) => item.kategori === (kategori as KategoriIkan));
  }

  findKatalog(kategori?: string): IkanEntity[] {
    return this.findAll(kategori);
  }

  findOne(id: number): IkanEntity {
    const found = this.items.find((item) => item.id === id);
    if (!found) {
      throw new NotFoundException(`Data ikan dengan id ${id} tidak ditemukan`);
    }
    return found;
  }

  private assertUniqueName(nama: string, excludeId?: number): void {
    const normalized = nama.trim().toLowerCase();
    const duplicate = this.items.find(
      (item) => item.id !== excludeId && item.nama.trim().toLowerCase() === normalized,
    );
    if (duplicate) {
      throw new ConflictException(`Produk ikan dengan nama "${nama.trim()}" sudah terdaftar`);
    }
  }

  create(dto: CreateIkanDto): IkanEntity {
    const namaBersih = dto.nama.trim();
    this.assertUniqueName(namaBersih);

    const created: IkanEntity = {
      id: this.nextId++,
      ...dto,
      nama: namaBersih,
    };
    this.items.push(created);
    return created;
  }

  update(id: number, dto: UpdateIkanDto): IkanEntity {
    const current = this.findOne(id);
    const nextNama = dto.nama !== undefined ? dto.nama.trim() : current.nama;
    this.assertUniqueName(nextNama, id);

    const updated: IkanEntity = {
      ...current,
      ...dto,
      nama: nextNama,
    };
    this.items = this.items.map((item) => (item.id === id ? updated : item));
    return updated;
  }

  remove(id: number): { deleted: boolean; id: number } {
    this.findOne(id);
    this.items = this.items.filter((item) => item.id !== id);
    return { deleted: true, id };
  }
}
