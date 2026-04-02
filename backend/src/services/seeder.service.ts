import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Word, WordCategory, WordDifficulty } from '../models/word.model';
import { User, UserDocument } from '../models/user.model';
import { HashService } from '../auth/services/hash.service';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SeederService implements OnApplicationBootstrap {
  constructor(
    @InjectModel(Word.name) private wordModel: Model<Word>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private hashService: HashService,
    private configService: ConfigService,
  ) { }

  async onApplicationBootstrap() {
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    if (nodeEnv !== 'development') {
      console.log(`[Seeder] skipped in ${nodeEnv} environment`);
      return;
    }

    await this.seedAdminUser();
    await this.seedWords();
  }

  private async seedAdminUser() {
    const admin = await this.userModel.findOne({ username: 'test' }).exec();
    if (!admin) {
      const hashPassword = await this.hashService.hashPassword('test123');
      await this.userModel.create({
        username: 'test',
        email: 'admin@pictionary.app',
        hashPassword: hashPassword,
        stats: { totalGames: 0, totalScore: 0, avgSuccessRate: 0, avgTimeMs: 0 }
      });
      console.log('[Seeder] Compte Admin par défaut créé.');
    }
  }

  private async seedWords() {
    const count = await this.wordModel.countDocuments().exec();
    if (count === 0) {
      // Load labels from shared JSON file (built image path)
      // dist/services -> /app/dist/services : up 2 levels to /app, then classes.json
      const classesPath = path.resolve(__dirname, '../../classes.json');
      let labels: string[];

      if (fs.existsSync(classesPath)) {
        labels = JSON.parse(fs.readFileSync(classesPath, 'utf-8'));
      } else {
        // Fallback when running from source tree or other cwd
        const fallbackPath = path.resolve(process.cwd(), 'classes.json');
        if (fs.existsSync(fallbackPath)) {
          labels = JSON.parse(fs.readFileSync(fallbackPath, 'utf-8'));
        } else {
          throw new Error(`classes.json introuvable: ${classesPath} et ${fallbackPath}`);
        }
      }

      // Define categories and difficulties for each label (in alphabetical order matching classes.json)
      const wordConfigs = [
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.MEDIUM }, // airplane
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.HARD }, // anvil
        { category: WordCategory.FOOD, difficulty: WordDifficulty.EASY }, // banana
        { category: WordCategory.FOOD, difficulty: WordDifficulty.MEDIUM }, // broccoli
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.MEDIUM }, // butterfly
        { category: WordCategory.FOOD, difficulty: WordDifficulty.EASY }, // carrot
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.EASY }, // cat
        { category: WordCategory.FOOD, difficulty: WordDifficulty.EASY }, // donut
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.MEDIUM }, // eyeglasses
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.EASY }, // fish
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.EASY }, // ladder
        { category: WordCategory.FOOD, difficulty: WordDifficulty.MEDIUM }, // lollipop
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.HARD }, // octopus
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.MEDIUM }, // paper%20clip
        { category: WordCategory.FOOD, difficulty: WordDifficulty.EASY }, // pizza
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.MEDIUM }, // sea%20turtle
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.EASY }, // sheep
        { category: WordCategory.ANIMALS, difficulty: WordDifficulty.MEDIUM }, // spider
        { category: WordCategory.FOOD, difficulty: WordDifficulty.EASY }, // strawberry
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.EASY }, // t-shirt
        { category: WordCategory.OBJECTS, difficulty: WordDifficulty.EASY }, // umbrella
      ];

      const defaultWords = labels.map((label, index) => ({
        label,
        ...wordConfigs[index]
      }));

      await this.wordModel.insertMany(defaultWords);
      console.log('[Seeder] Base de données initialisée avec les 21 mots QuickDraw.');
    }
  }
}