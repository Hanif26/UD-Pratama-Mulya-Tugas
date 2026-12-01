import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { BentukIkan, KategoriIkan } from '../ikan.entity';

export class UpdateIkanDto {
  @IsOptional()
  @IsString()
  nama?: string;

  @IsOptional()
  @IsIn(['nila', 'lele', 'dori', 'lainnya'])
  kategori?: KategoriIkan;

  @IsOptional()
  @IsIn(['fillet', 'potong', 'utuh'])
  bentuk?: BentukIkan;

  @IsOptional()
  @IsNumber()
  @Min(0)
  hargaPerKg?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stokKg?: number;

  @IsOptional()
  @IsString()
  deskripsi?: string;
}
