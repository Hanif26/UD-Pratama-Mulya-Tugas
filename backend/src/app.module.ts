import { Module } from '@nestjs/common';
import { IkanModule } from './ikan/ikan.module';

@Module({
  imports: [IkanModule],
})
export class AppModule {}
