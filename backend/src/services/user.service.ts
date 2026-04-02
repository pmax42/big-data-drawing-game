import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../models/user.model';
import { HashService } from '../auth/services/hash.service';
import { Game } from '../models/game.model';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly hashService: HashService,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }
  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userModel.findOne({ username }).exec();
  }

  async create(createUserDto: any): Promise<User> {
    // Si un mot de passe est fourni, on le hash et on le mappe sur hashPassword
    let userToCreate = { ...createUserDto };
    if (userToCreate.password) {
      userToCreate.hashPassword = await this.hashService.hashPassword(userToCreate.password);
      delete userToCreate.password;
    }
    const createdUser = new this.userModel(userToCreate);
    return createdUser.save();
  }
  async update(id: string, updateUserDto: Partial<User>): Promise<User | null> {
    return this.userModel.findByIdAndUpdate(id, updateUserDto, { new: true }).exec();
  }

  async remove(id: string): Promise<User | null> {
    return this.userModel.findByIdAndDelete(id).exec();
  }
  async getTopPlayers(limit: number = 10): Promise<User[]> {
    return this.userModel
      .find()
      .sort({ 'stats.highScore': -1, 'stats.totalGames': -1 }) // Sort by best average time, then by most games played
      .limit(limit)
      .exec();
  }

  async updateUserStatsAfterGame(userId: string, game: Game): Promise<void> {
    const user = await this.userModel.findById(userId);
    if (!user) return;

    const stats = user.stats || {};
    
    // Calculate game statistics
    const gameScore = game.gameScore || 0;
    const successfulRounds = game.rounds.filter(round => round.result.success).length;
    const totalRounds = game.rounds.length;

    // Update statistics
    stats.totalGames = (stats.totalGames || 0) + 1;
    stats.totalScore = (stats.totalScore || 0) + gameScore;
    stats.totalSuccessfulRounds = (stats.totalSuccessfulRounds || 0) + successfulRounds;
    stats.totalRoundsPlayed = (stats.totalRoundsPlayed || 0) + totalRounds;
    
    // Update high score
    if (gameScore > (stats.highScore || 0)) {
      stats.highScore = gameScore;
    }

    // Calculate averages
    stats.averageScorePerGame = stats.totalScore / stats.totalGames;
    stats.winRate = (stats.totalSuccessfulRounds / stats.totalRoundsPlayed) * 100;
    
    // Update average time (only for successful rounds)
    if (successfulRounds > 0) {
      const successfulRoundsTotalTime = game.rounds
        .filter(round => round.result.success)
        .reduce((sum, round) => sum + round.result.timeMs, 0);
      
      const currentTotalSuccessfulTime = (stats.avgTime || 0) * (stats.totalSuccessfulRounds - successfulRounds);
      stats.avgTime = (currentTotalSuccessfulTime + successfulRoundsTotalTime) / stats.totalSuccessfulRounds;
    }

    await this.userModel.findByIdAndUpdate(userId, { stats });
  }
  async getAverages() {
    const users = await this.userModel.find();
    
    // Map and coerce all stats fields to numbers, defaulting to 0
    const validUsers = users
      .map(u => {
        const stats = u.stats || {};
        return {
          totalScore: Number(stats.totalScore) || 0,
          highScore: Number(stats.highScore) || 0,
          totalGames: Number(stats.totalGames) || 0
        };
      })
      .filter(stats =>
        stats.totalGames > 0 &&
        !isNaN(stats.totalScore) &&
        !isNaN(stats.highScore) &&
        stats.totalScore > 0
      );

    if (validUsers.length === 0) {
      return { 
        totalScore: 0, 
        highScore: 0, 
        averageScorePerGame: 0 
      };
    }

    // Calculate totals across all users
    const totals = validUsers.reduce((acc, stats) => {
      acc.totalScore += stats.totalScore;
      acc.totalGames += stats.totalGames;
      acc.highScoreSum += stats.highScore;
      return acc;
    }, { totalScore: 0, totalGames: 0, highScoreSum: 0 });

    // Return averages with proper rounding to 2 decimal places
    return {
      totalScore: Math.round((totals.totalScore / validUsers.length) * 100) / 100,
      highScore: Math.round((totals.highScoreSum / validUsers.length) * 100) / 100,
      averageScorePerGame: Math.round((totals.totalScore / totals.totalGames) * 100) / 100
    };
  }
}
