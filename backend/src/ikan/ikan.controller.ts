import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { IkanService } from './ikan.service';
import { CreateIkanDto } from './dto/create-ikan.dto';
import { UpdateIkanDto } from './dto/update-ikan.dto';

@Controller('ikan')
export class IkanController {
  constructor(private readonly ikanService: IkanService) {}

  @Get()
  findAll(@Query('kategori') kategori?: string) {
    return this.ikanService.findAll(kategori);
  }

  @Get('katalog')
  findKatalog(@Query('kategori') kategori?: string) {
    return this.ikanService.findKatalog(kategori);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ikanService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateIkanDto) {
    return this.ikanService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateIkanDto) {
    return this.ikanService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.ikanService.remove(id);
  }
}
