import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {Drawing, DrawingSchema, Game, GameSchema} from '../models/game.model';
import { GameService } from '../services/game.service';
import { GameController } from '../controllers/game.controller';
import { WordModule } from './word.module';
import { UserModule } from './user.module'; // Import UserModule
import {DrawingController} from "../controllers/drawing.controller";
import {DrawingService} from "../services/drawing.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Game.name, schema: GameSchema },
      { name: Drawing.name, schema: DrawingSchema },
    ]),
    WordModule,
    UserModule,
  ],
  controllers: [GameController, DrawingController],
  providers: [GameService, DrawingService],
  exports: [GameService, DrawingService],
})
export class GameModule {}
