import { Module } from '@nestjs/common';
import { DataVisualizationController } from '../controllers/data-visualization.controller';
import { WordModule } from './word.module';
import { GameModule } from './game.module';
import { UserModule } from './user.module';

@Module({
  imports: [WordModule, GameModule, UserModule],
  controllers: [DataVisualizationController],
})
export class DataVisualizationModule {}
