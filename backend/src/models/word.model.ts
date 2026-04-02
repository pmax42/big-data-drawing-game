import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type WordDocument = HydratedDocument<Word>;

// Enum pour les catégories de mots
export enum WordCategory {
  ANIMALS = 'animals',
  OBJECTS = 'objects',
  FOOD = 'food',
}

// Enum pour les niveaux de difficulté
export enum WordDifficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

// Sous-schéma pour les métriques des mots
@Schema({ _id: false })
class WordMetrics {
  @ApiProperty({ description: 'Total number of attempts for this word', default: 0 })
  @Prop({ default: 0 })
  totalAttempts: number;

  @ApiProperty({ description: 'Total number of successful guesses for this word', default: 0 })
  @Prop({ default: 0 })
  totalSuccess: number;

  @ApiProperty({ description: 'Success rate (0-1) for this word', default: 0 })
  @Prop({ default: 0 })
  successRate: number;

  @ApiProperty({ description: 'Average time in milliseconds for successful guesses', default: 0 })
  @Prop({ default: 0 })
  avgTimeMs: number;

  @ApiProperty({ description: 'Last time the metrics were updated' })
  @Prop({ type: Date, default: Date.now })
  lastUpdated: Date;
}

const WordMetricsSchema = SchemaFactory.createForClass(WordMetrics);

@Schema({ timestamps: true })
export class Word {
  @ApiProperty({ description: 'The word or term to guess', example: 'elephant' })
  @Prop({ required: true })
  label: string;
  @ApiProperty({ 
    description: 'Category of the word', 
    enum: WordCategory,
    example: WordCategory.ANIMALS
  })
  @Prop({ 
    type: String, 
    enum: Object.values(WordCategory),
    required: true 
  })
  category: WordCategory;

  @ApiProperty({ 
    description: 'Difficulty level of the word', 
    enum: WordDifficulty,
    example: WordDifficulty.MEDIUM
  })
  @Prop({ 
    type: String, 
    enum: Object.values(WordDifficulty),
    required: true
  })
  difficulty: WordDifficulty;

  @ApiProperty({ 
    description: 'Word performance metrics',
    type: WordMetrics
  })
  @Prop({ type: WordMetricsSchema, default: () => ({}) })
  metrics: WordMetrics;
}

export const WordSchema = SchemaFactory.createForClass(Word);
