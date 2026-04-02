import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    Put,
    Delete,
    Query,
    NotFoundException,
    BadRequestException,
    UseGuards
} from '@nestjs/common';
import {ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery} from '@nestjs/swagger';
import {WordService} from '../services/word.service';
import {Word, WordCategory, WordDifficulty} from '../models/word.model';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';

@ApiTags('words')
@Controller('words')
export class WordController {
    constructor(private readonly wordService: WordService) {
    }

    @ApiOperation({summary: 'Get all words', description: 'Retrieves all words in the database'})
    @ApiResponse({status: 200, description: 'List of words retrieved successfully', type: [Word]})
    @Get()
    async findAll(): Promise<Word[]> {
        return this.wordService.findAll();
    }

    @ApiOperation({summary: 'Get word by ID', description: 'Retrieves a specific word by its ID'})
    @ApiParam({name: 'id', description: 'Word ID', example: '60d21b4667d0d8992e610c85'})
    @ApiResponse({status: 200, description: 'Word retrieved successfully', type: Word})
    @ApiResponse({status: 404, description: 'Word not found'})
    @Get(':id')
    async findById(@Param('id') id: string): Promise<Word> {
        const word = await this.wordService.findById(id);
        if (!word) {
            throw new NotFoundException(`Word with ID ${id} not found`);
        }
        return word;
    }

    @ApiOperation({summary: 'Get words by category', description: 'Retrieves all words of a specific category'})
    @ApiParam({name: 'category', enum: WordCategory, description: 'Word category'})
    @ApiResponse({status: 200, description: 'List of words in the specified category', type: [Word]})
    @Get('category/:category')
    async findByCategory(@Param('category') category: WordCategory): Promise<Word[]> {
        return this.wordService.findByCategory(category);
    }

    @ApiOperation({summary: 'Get most difficult words', description: 'Returns words with the lowest success rate'})
    @ApiResponse({status: 200, description: 'Most difficult words retrieved successfully', type: [Word]})
    @Get('difficulty/hardest')
    async getMostDifficultWords(): Promise<Word[]> {
        return this.wordService.getMostDifficultWords();
    }

    @ApiOperation({summary: 'Get easiest words', description: 'Returns words with the highest success rate'})
    @ApiResponse({status: 200, description: 'Easiest words retrieved successfully', type: [Word]})
    @Get('difficulty/easiest')
    async getEasiestWords(): Promise<Word[]> {
        return this.wordService.getEasiestWords();
    }

    @ApiOperation({
        summary: 'Get words by difficulty',
        description: 'Retrieves all words of a specific difficulty level'
    })
    @ApiParam({name: 'difficulty', enum: WordDifficulty, description: 'Word difficulty level'})
    @ApiResponse({status: 200, description: 'List of words with the specified difficulty', type: [Word]})
    @Get('difficulty/:difficulty')
    async findByDifficulty(@Param('difficulty') difficulty: WordDifficulty): Promise<Word[]> {
        return this.wordService.findByDifficulty(difficulty);
    }

    @ApiOperation({summary: 'Create new word', description: 'Creates a new word in the database'})
    @ApiResponse({status: 201, description: 'Word created successfully', type: Word})
    @ApiResponse({status: 400, description: 'Bad request'})
    @UseGuards(JwtAuthGuard)
    @Post()
    async create(@Body() createWordDto: Partial<Word>): Promise<Word> {
        return this.wordService.create(createWordDto);
    }

    @ApiOperation({summary: 'Update word', description: 'Updates an existing word by ID'})
    @ApiParam({name: 'id', description: 'Word ID', example: '60d21b4667d0d8992e610c85'})
    @ApiResponse({status: 200, description: 'Word updated successfully', type: Word})
    @ApiResponse({status: 404, description: 'Word not found'})
    @ApiResponse({status: 400, description: 'Bad request'})
    @UseGuards(JwtAuthGuard)
    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() updateWordDto: Partial<Word>,
    ): Promise<Word> {
        const updatedWord = await this.wordService.update(id, updateWordDto);
        if (!updatedWord) {
            throw new NotFoundException(`Word with ID ${id} not found`);
        }
        return updatedWord;
    }

    @ApiOperation({
        summary: 'Get random word',
        description: 'Returns a random word, optionally filtered by category and difficulty'
    })
    @ApiQuery({name: 'category', enum: WordCategory, required: false, description: 'Optional category filter'})
    @ApiQuery({name: 'difficulty', enum: WordDifficulty, required: false, description: 'Optional difficulty filter'})
    @ApiResponse({status: 200, description: 'Random word retrieved successfully', type: Word})
    @ApiResponse({status: 404, description: 'No words found in the specified category/difficulty'})
    @Get('random')
    async getRandomWord(
        @Query('category') category?: WordCategory,
        @Query('difficulty') difficulty?: WordDifficulty
    ): Promise<Word> {
        const word = await this.wordService.getRandomWord(category, difficulty);
        if (!word) {
            throw new NotFoundException(`No words found${category ? ` in category ${category}` : ''}${difficulty ? ` with difficulty ${difficulty}` : ''}`);
        }
        return word;
    }

    @ApiOperation({
        summary: 'Get words with metrics',
        description: 'Returns all words that have been used in games with their performance metrics'
    })
    @ApiResponse({
        status: 200,
        description: 'Words with metrics retrieved successfully',
        type: [Word]
    }) @Get('metrics/all')
    async getWordsWithMetrics(): Promise<Word[]> {
        return this.wordService.getWordsWithMetrics();
    }

    @ApiTags('game-setup')
    @ApiOperation({
        summary: 'Get multiple unique random words',
        description: 'Retrieves a specified number of unique random words for game setup'
    })
    @ApiQuery({name: 'count', description: 'Number of words to retrieve', required: false, type: Number, example: 5})
    @ApiQuery({name: 'category', description: 'Category filter', required: false, enum: WordCategory})
    @ApiQuery({name: 'difficulty', description: 'Difficulty filter', required: false, enum: WordDifficulty})
    @ApiResponse({status: 200, description: 'List of random words retrieved successfully', type: [Word]})
    @Get('game/random-set')
    async getMultipleRandomWords(
        @Query('count') count?: number,
        @Query('category') category?: WordCategory[],
        @Query('difficulty') difficulty?: WordDifficulty,
    ): Promise<Word[]> {
        return this.wordService.getMultipleUniqueRandomWords(count || 5, category, difficulty);
    }
}
