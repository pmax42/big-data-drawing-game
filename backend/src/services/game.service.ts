import {Injectable} from '@nestjs/common';
import {InjectModel} from '@nestjs/mongoose';
import {Model, Types} from 'mongoose';
import {Drawing, DrawingDocument, Game, GameDocument} from '../models/game.model';
import {UserService} from './user.service';
import {WordService} from './word.service';
import {createCanvas} from "canvas";

// Scoring constants
const BASE_SCORE = 1000;
const MAX_TIME_SECONDS = 20;
const TIME_BONUS_MULTIPLIER = 0.5;
const CONFIDENCE_BONUS_MULTIPLIER = 50;
const COMPLETION_BONUS = 500;

@Injectable()
export class GameService {
    constructor(
        @InjectModel(Game.name) private gameModel: Model<GameDocument>,
        private readonly userService: UserService,
        private readonly wordService: WordService
    ) {
    }

    async findAll(): Promise<Game[]> {
        return this.gameModel.find().exec();
    }

    async findById(id: string): Promise<Game | null> {
        return this.gameModel.findById(id).populate([{path: 'rounds.wordId', model: 'Word'}]).exec();
    }

    async findByUserId(userId: string): Promise<Game[]> {
        return this.gameModel.find({userId, completed:true}).exec();
    }

    async create(createGameDto: Partial<Game>): Promise<Game> {
        const createdGame = new this.gameModel(createGameDto);
        return createdGame.save();
    }

    /**
     * Calculate score for a single round
     */
    private calculateRoundScore(timeMs: number, success: boolean, confidence?: number): number {
        if (!success) return 0;

        const timeSeconds = timeMs / 1000;
        const timeBonus = Math.max(0, (MAX_TIME_SECONDS - timeSeconds) * TIME_BONUS_MULTIPLIER * BASE_SCORE / MAX_TIME_SECONDS);
        const confidenceBonus = confidence ? confidence * CONFIDENCE_BONUS_MULTIPLIER : 0;

        return Math.round(BASE_SCORE + timeBonus + confidenceBonus);
        }    async update(id: string, updateGameDto: Partial<Game>): Promise<Game | null> {
      // Calculate scores if the game is being completed
      if (updateGameDto.completed) {
        const game = await this.gameModel.findById(id);
        if (game) {
          if (updateGameDto.rounds) {
            game.rounds = updateGameDto.rounds as any;
          }
          if (updateGameDto.completed !== undefined) {
            game.completed = updateGameDto.completed;
          }

          let totalGameScore = 0;
          
          // Calculate round scores
          for (let i = 0; i < game.rounds.length; i++) {
            const round = game.rounds[i];
            const latestAttempt = round.attempts?.[round.attempts.length - 1];
            const roundScore = this.calculateRoundScore(
              round.result.timeMs, 
              round.result.success, 
              latestAttempt?.confidence
            );
            game.rounds[i].roundScore = roundScore;
            totalGameScore += roundScore;
          }

          const allRoundsSuccessful = game.rounds.every(round => round.result.success);
          if (allRoundsSuccessful) {
            totalGameScore += COMPLETION_BONUS;
          }

          game.gameScore = totalGameScore;
          
          game.markModified('rounds');
          game.markModified('gameScore');
          
          await game.save();
          await this.userService.updateUserStatsAfterGame(game.userId.toString(), game);
          
          // Update word metrics for each round
          for (const round of game.rounds) {
            await this.wordService.updateWordMetrics(round.wordId.toString(), round.result.success, round.result.timeMs);
          }
          
          return game;
        }
      }

      // If not completed, just update as usual
      return this.gameModel.findByIdAndUpdate(id, updateGameDto, { new: true }).exec();
    }


    async remove(id: string): Promise<Game | null> {
        return this.gameModel.findByIdAndDelete(id).exec();
    }

    async getRecentGames(limit: number = 10): Promise<Game[]> {
        return this.gameModel
            .find()
            .sort({startTime: -1}) // -1 pour descendant (plus récent en premier)
            .limit(limit)
            .exec();
    }

    async getGameStats() {
        return this.gameModel.aggregate([
            {
                $unwind: '$rounds'
            },
            {
                $group: {
                    _id: null,
                    totalGames: {$sum: 1},
                    avgTimeMs: {$avg: '$rounds.result.timeMs'},
                    successRate: {
                        $avg: {$cond: [{$eq: ['$rounds.result.success', true]}, 1, 0]}
                    }
                }
            }
        ]).exec();
    }    async getGameStatsByPeriod(days: number = 30, category?: string, player?: string) {
        const date = new Date();
        date.setDate(date.getDate() - days);

        // Construire le pipeline d'agrégation avec filtres optionnels
        const pipeline: any[] = [
            {
                $match: {
                    startTime: {$gte: date},
                    completed: true
                }
            }
        ];

        // Ajouter un filtre par joueur si spécifié
        if (player) {
            // Nous devons joindre avec la collection User pour filtrer par nom d'utilisateur
            pipeline.push(
                {
                    $lookup: {
                        from: 'users',
                        localField: 'userId',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                {
                    $unwind: '$user'
                },
                {
                    $match: {
                        'user.username': player
                    }
                }
            );
        }

        // Décomposer les rounds
        pipeline.push({
            $unwind: '$rounds'
        });

        // Joindre avec les mots pour avoir les informations de catégorie
        pipeline.push({
            $lookup: {
                from: 'words',
                localField: 'rounds.wordId',
                foreignField: '_id',
                as: 'wordInfo'
            }
        });

        pipeline.push({
            $unwind: '$wordInfo'
        });

        // Ajouter un filtre par catégorie si spécifié
        if (category) {
            pipeline.push({
                $match: {
                    'wordInfo.category': category
                }
            });
        }

        pipeline.push(
            {
                $group: {
                    _id: {
                        year: {$year: '$startTime'},
                        month: {$month: '$startTime'},
                        day: {$dayOfMonth: '$startTime'}
                    },
                    date: {
                        $first: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: '$startTime'
                            }
                        }
                    },
                    totalGames: {$addToSet: '$_id'},
                    totalRounds: {$sum: 1},
                    successfulRounds: {
                        $sum: {
                            $cond: ['$rounds.result.success', 1, 0]
                        }
                    },
                    avgTimeMs: {$avg: '$rounds.result.timeMs'}
                }
            },
            {
                $project: {
                    _id: 0,
                    date: 1,
                    totalGames: {$size: '$totalGames'},
                    totalRounds: 1,
                    successfulRounds: 1,
                    avgTimeMs: 1,
                    successRate: {
                        $cond: [
                            {$gt: ['$totalRounds', 0]},
                            {$divide: ['$successfulRounds', '$totalRounds']},
                            0
                        ]
                    }
                }
            },
            {
                $sort: {'date': 1}
            }
        );

        return this.gameModel.aggregate(pipeline).exec();
    }

    async recalculateScoresForAllGames(): Promise<void> {
        const completedGames = await this.gameModel.find({ completed: true });
        
        for (const game of completedGames) {
            let totalGameScore = 0;
            
            // Calculate round scores
            for (let i = 0; i < game.rounds.length; i++) {
                const round = game.rounds[i];
                const latestAttempt = round.attempts?.[round.attempts.length - 1];
                const roundScore = this.calculateRoundScore(
                    round.result.timeMs, 
                    round.result.success, 
                    latestAttempt?.confidence
                );
                game.rounds[i].roundScore = roundScore;
                totalGameScore += roundScore;
            }

            // Add completion bonus if all rounds are successful
            const allRoundsSuccessful = game.rounds.every(round => round.result.success);
            if (allRoundsSuccessful) {
                totalGameScore += COMPLETION_BONUS;
            }

            game.gameScore = totalGameScore;
            game.markModified('rounds');
            game.markModified('gameScore');
            
            await game.save();
        }
    }
}
