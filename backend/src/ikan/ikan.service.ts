
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, KategoriIkan as PrismaKategoriIkan } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIkanDto } from './dto/create-ikan.dto';
import { UpdateIkanDto } from './dto/update-ikan.dto';

@Injectable()
export class IkanService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(kategori?: string) {
    return this.prisma.ikan.findMany({
      where: kategori
        ? { kategori: kategori as PrismaKategoriIkan }
        : undefined,
      orderBy: { id: 'asc' },
    });
  }

  async findKatalog(kategori?: string) {
    return this.findAll(kategori);
  }

  async findOne(id: number) {
    const found = await this.prisma.ikan.findUnique({
      where: { id },
    });

    if (!found) {
      throw new NotFoundException(
        `Data ikan dengan id ${id} tidak ditemukan`,
      );
    }

    return found;
  }

  private async assertUniqueName(
    nama: string,
    excludeId?: number,
  ): Promise<void> {
    const duplicate = await this.prisma.ikan.findFirst({
      where: {
        nama: {
          equals: nama.trim(),
          mode: 'insensitive',
        },
        ...(excludeId !== undefined
          ? { id: { not: excludeId } }
          : {}),
      },
    });

    if (duplicate) {
      throw new ConflictException(
        `Produk ikan dengan nama "${nama.trim()}" sudah terdaftar`,
      );
    }
  }

  async create(dto: CreateIkanDto) {
    const namaBersih = dto.nama.trim();

    await this.assertUniqueName(namaBersih);

    try {
      return await this.prisma.ikan.create({
        data: {
          ...dto,
          nama: namaBersih,
          kategori: dto.kategori as PrismaKategoriIkan,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Produk ikan dengan nama "${namaBersih}" sudah terdaftar`,
        );
      }

      throw error;
    }
  }

  async update(id: number, dto: UpdateIkanDto) {
    const current = await this.findOne(id);

    const nextNama =
      dto.nama !== undefined ? dto.nama.trim() : current.nama;

    await this.assertUniqueName(nextNama, id);

    try {
      return await this.prisma.ikan.update({
        where: { id },
        data: {
          ...dto,
          nama: nextNama,
          kategori: dto.kategori as PrismaKategoriIkan | undefined,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Produk ikan dengan nama "${nextNama}" sudah terdaftar`,
        );
      }

      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.prisma.ikan.delete({
      where: { id },
    });

    return { deleted: true, id };
  }
}
