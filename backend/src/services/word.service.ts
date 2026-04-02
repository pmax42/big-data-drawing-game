import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Word, WordDocument, WordCategory, WordDifficulty } from '../models/word.model';

@Injectable()
export class WordService {
  constructor(@InjectModel(Word.name) private wordModel: Model<WordDocument>) {}

  async findAll(): Promise<Word[]> {
    return this.wordModel.find().exec();
  }
  async findById(id: string): Promise<Word | null> {
    return this.wordModel.findById(id).exec();
  }
  async findByCategory(category: WordCategory): Promise<Word[]> {
    return this.wordModel.find({ category }).exec();
  }

  async findByDifficulty(difficulty: WordDifficulty): Promise<Word[]> {
    return this.wordModel.find({ difficulty }).exec();
  }

  async create(createWordDto: Partial<Word>): Promise<Word> {
    const createdWord = new this.wordModel(createWordDto);
    return createdWord.save();
  }
  async update(id: string, updateWordDto: Partial<Word>): Promise<Word | null> {
    return this.wordModel.findByIdAndUpdate(id, updateWordDto, { new: true }).exec();
  }
  async remove(id: string): Promise<Word | null> {
    return this.wordModel.findByIdAndDelete(id).exec();
  }  async getRandomWord(category?: WordCategory, difficulty?: WordDifficulty): Promise<Word | null> {
    const query: any = {};
    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    
    const count = await this.wordModel.countDocuments(query).exec();
    if (count === 0) {
      return null;
    }
    const random = Math.floor(Math.random() * count);
    return this.wordModel.findOne(query).skip(random).exec();
  }

  async getMostDifficultWords(limit: number = 5): Promise<Word[]> {
    return this.wordModel
      .find({ 'metrics.totalAttempts': { $gt: 0 } })
      .sort({ 'metrics.successRate': 1 }) // 1 pour ascendant (taux de réussite plus bas)
      .limit(limit)
      .exec();
  }

  async getEasiestWords(limit: number = 5): Promise<Word[]> {
    return this.wordModel
      .find({ 'metrics.totalAttempts': { $gt: 0 } })
      .sort({ 'metrics.successRate': -1 }) // -1 pour descendant (taux de réussite plus haut)
      .limit(limit)
      .exec();
  }
  async getWordsWithMetrics(): Promise<Word[]> {
    return this.wordModel
      .find({ 'metrics.totalAttempts': { $gt: 0 } })
      .select('label category metrics')
      .exec();
  }
  async getMultipleUniqueRandomWords(count: number = 5, category?: WordCategory[], difficulty?: WordDifficulty): Promise<Word[]> {
    const query: any = {};
    if (category) query.category = {$in:category};
    if (difficulty) query.difficulty = difficulty;
    
    // Get total count of matching words
    const totalWords = await this.wordModel.countDocuments(query).exec();
    
    // If we don't have enough words, return all we have
    if (totalWords <= count) {
      return this.wordModel.find(query).exec();
    }
    
    // Get random words using aggregation pipeline with $sample
    return this.wordModel
      .aggregate([
        { $match: query },
        { $sample: { size: count } }
      ])
      .exec();
  }  async updateWordMetrics(wordId: string, success: boolean, timeMs: number): Promise<Word | null> {
    try {
      const word = await this.wordModel.findById(wordId);
      if (!word) {
        return null;
      }

      // Ensure metrics is initialized
      if (!word.metrics) {
        word.metrics = {
          totalAttempts: 0,
          totalSuccess: 0,
          successRate: 0,
          avgTimeMs: 0,
          lastUpdated: new Date()
        };
      }

      word.metrics.totalAttempts = (word.metrics.totalAttempts || 0) + 1;
      if (success) {
        word.metrics.totalSuccess = (word.metrics.totalSuccess || 0) + 1;
        // Calculate new average time
        const currentTotalTime = (word.metrics.avgTimeMs || 0) * (word.metrics.totalSuccess - 1);
        word.metrics.avgTimeMs = (currentTotalTime + timeMs) / word.metrics.totalSuccess;
      }

      word.metrics.successRate = word.metrics.totalAttempts > 0 ? (word.metrics.totalSuccess / word.metrics.totalAttempts) : 0;
      word.metrics.lastUpdated = new Date();

      word.markModified('metrics');
      return await word.save();
    } catch (error) {
      console.error(`Error updating word metrics for ${wordId}:`, error);
      throw error;
    }
  }
}
