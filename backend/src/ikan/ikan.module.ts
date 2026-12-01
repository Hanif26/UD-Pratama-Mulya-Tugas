import { Module } from '@nestjs/common';
import { IkanController } from './ikan.controller';
import { IkanService } from './ikan.service';

@Module({
  controllers: [IkanController],
  providers: [IkanService],
})
export class IkanModule {}
