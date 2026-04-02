import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Word, WordSchema } from '../models/word.model';
import { WordService } from '../services/word.service';
import { WordController } from '../controllers/word.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Word.name, schema: WordSchema },
    ]),
  ],
  controllers: [WordController],
  providers: [WordService],
  exports: [WordService, MongooseModule],
})
export class WordModule {}
