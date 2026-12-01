import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { BentukIkan, KategoriIkan } from '../ikan.entity';

export class CreateIkanDto {
  @IsString()
  @IsNotEmpty()
  nama: string;

  @IsIn(['nila', 'lele', 'dori', 'lainnya'])
  kategori: KategoriIkan;

  @IsIn(['fillet', 'potong', 'utuh'])
  bentuk: BentukIkan;

  @IsNumber()
  @Min(0)
  hargaPerKg: number;

  @IsNumber()
  @Min(0)
  stokKg: number;

  @IsOptional()
  @IsString()
  deskripsi?: string;
}
