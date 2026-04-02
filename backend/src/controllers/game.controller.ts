import { Controller, Get, Post, Body, Param, Put, Delete, Query, NotFoundException, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GameService } from '../services/game.service';
import { Game, Round } from '../models/game.model';
import { WordService } from '../services/word.service';
import { Word, WordCategory } from '../models/word.model';
import { Types } from 'mongoose';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {DrawingService} from "../services/drawing.service";

// Define an interface for the MongoDB document for Word
interface WordDocument extends Word {
  _id: Types.ObjectId | string;
}

@ApiTags('games')
@Controller('games')
@UseGuards(JwtAuthGuard)
export class GameController {
  constructor(
    private readonly gameService: GameService,
    private readonly wordService: WordService,
    private readonly drawingService: DrawingService
  ) {}

  @Get()
  async findAll(): Promise<Game[]> {
    return this.gameService.findAll();
  }
  @Get('user/:userId')
  async findByUserId(@Param('userId') userId: string): Promise<Game[]> {
    return this.gameService.findByUserId(userId);
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<Game> {
    const game = await this.gameService.findById(id);
    if (!game) {
      throw new NotFoundException(`Game with ID ${id} not found`);
    }
    return game;
  }

  @Post()
  async create(@Body() createGameDto: Partial<Game>): Promise<Game> {
    return this.gameService.create(createGameDto);
  }
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateGameDto: Partial<Game>,
  ): Promise<Game> {
    const updatedGame = await this.gameService.update(id, updateGameDto);
    if (!updatedGame) {
      throw new NotFoundException(`Game with ID ${id} not found`);
    }
    return updatedGame;
  }
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<Game> {
    const deletedGame = await this.gameService.remove(id);
    if (!deletedGame) {
      throw new NotFoundException(`Game with ID ${id} not found`);
    }
    return deletedGame;
  }

  @Get('recent')
  async getRecentGames(@Query('limit') limit?: number): Promise<Game[]> {
    return this.gameService.getRecentGames(limit);
  }

  @Get('stats/global')
  async getGameStats() {
    return this.gameService.getGameStats();
  }
  @Get('stats/period')
  async getGameStatsByPeriod(@Query('days') days?: number) {
    return this.gameService.getGameStatsByPeriod(days);
  }

  @ApiOperation({ 
    summary: 'Initialize new game', 
    description: 'Creates a new game with a set of 5 unique random words for drawing' 
  })
  @ApiQuery({ name: 'userId', description: 'User ID', required: true })
  @ApiQuery({ name: 'wordCount', description: 'Number of words to include', required: false, type: Number })
  @ApiQuery({ name: 'category', description: 'Optional word category', required: false, enum: WordCategory })
  @ApiResponse({ status: 201, description: 'Game created successfully with random words', type: Game })
  @Post('setup')
  async setupNewGame(
    @Query('userId') userId: string,
    @Query('wordCount') wordCount = 5,
    @Body('category') category?: WordCategory[],
  ): Promise<any> {
    // 1. Get random words
    const randomWords = await this.wordService.getMultipleUniqueRandomWords(wordCount, category);
    
    if (!randomWords || randomWords.length === 0) {
      throw new NotFoundException(`No words found ${category ? `in category ${category}` : ''}`);
    }

    // Type assertion for MongoDB aggregation results
    // MongoDB aggregation returns plain objects, not class instances
    // 2. Create empty game structure with these words
    const drawings = await this.drawingService.generateEmptyDrawings(randomWords.length);
    const gameData: Partial<Game> = {
      userId: new Types.ObjectId(userId),
      startTime: new Date(),
      rounds: randomWords.map((word, index) => {
        // MongoDB Document has _id
        const wordDoc = word as unknown as { _id: Types.ObjectId, label: string, category: WordCategory };
        
        // Create rounds with all required fields
        const round: Partial<Round> = {
          wordId: wordDoc._id,
          drawing: drawings[index]._id,
          attempts: [],
          result: {
            success: false,
            timeMs: 0
          }
        };
        return round as Round;
      })
    };

    // 3. Save the game
    const newGame = await this.gameService.create(gameData);

    // 4. Return game with word details for the frontend
    return {
      game: newGame,
      words: randomWords.map(word => {
        const wordDoc = word as unknown as { _id: Types.ObjectId, label: string, category: WordCategory };
        return {
          id: wordDoc._id.toString(),
          label: wordDoc.label,
          category: wordDoc.category
        };
      })
    };
  }

  @Post('recalculate-scores')
  @ApiOperation({ summary: 'Recalculate scores for all completed games' })
  @ApiResponse({ status: 200, description: 'Scores recalculated successfully' })
  async recalculateScores(): Promise<{ message: string }> {
    await this.gameService.recalculateScoresForAllGames();
    return { message: 'Scores recalculated for all completed games' };
  }
}
