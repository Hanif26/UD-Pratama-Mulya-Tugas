
import { Module } from '@nestjs/common';
import { IkanModule } from './ikan/ikan.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, IkanModule],
})
export class AppModule {}
