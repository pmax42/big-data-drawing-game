import {Controller, Get, Query, UseGuards} from '@nestjs/common';
import {WordService} from '../services/word.service';
import {GameService} from '../services/game.service';
import {UserService} from '../services/user.service';
import {WordCategory} from '../models/word.model';
import {JwtAuthGuard} from '../auth/guards/jwt-auth.guard';

@Controller('data-visualization')
@UseGuards(JwtAuthGuard)
export class DataVisualizationController {
    constructor(
        private readonly wordService: WordService,
        private readonly gameService: GameService,
        private readonly userService: UserService,
    ) {
    }

    @Get('word-difficulty')
    async getWordDifficulty() {
        const words = await this.wordService.getWordsWithMetrics();
        return words.map(word => ({
            label: word.label,
            category: word.category,
            successRate: word.metrics.successRate,
            avgTimeMs: word.metrics.avgTimeMs,
            totalAttempts: word.metrics.totalAttempts,
        }));
    }

    @Get('category-performance')
    async getCategoryPerformance() {
        const words = await this.wordService.getWordsWithMetrics();

        // Grouper par catégorie
        const categories = {};
        words.forEach(word => {
            if (!categories[word.category]) {
                categories[word.category] = {
                    totalWords: 0,
                    totalAttempts: 0,
                    totalSuccess: 0,
                    totalTimeMs: 0,
                };
            }

            categories[word.category].totalWords += 1;
            categories[word.category].totalAttempts += word.metrics.totalAttempts;
            categories[word.category].totalSuccess += word.metrics.totalSuccess;
            categories[word.category].totalTimeMs += word.metrics.avgTimeMs * word.metrics.totalSuccess;
        });

        // Calculer les moyennes
        return Object.keys(categories).map(category => {
            const data = categories[category];
            return {
                category,
                successRate: data.totalSuccess / data.totalAttempts || 0,
                avgTimeMs: data.totalSuccess ? data.totalTimeMs / data.totalSuccess : 0,
                totalWords: data.totalWords,
            };
        });
    }

    @Get('performance-over-time')
    async getPerformanceOverTime(@Query('days') days: number = 30) {
        return this.gameService.getGameStatsByPeriod(days);
    }

    @Get('user-leaderboard')
    async getUserLeaderboard(@Query('limit') limit: number = 10) {
        const users = await this.userService.getTopPlayers(limit);
        return users.map(user => ({
            username: user.username,
            score: user.stats.highScore,
        }));
    }

    @Get('word-cloud')
    async getWordCloud(@Query('category') category?: WordCategory) {
        const words = await this.wordService.getWordsWithMetrics();

        return words
            .filter(word => !category || word.category === category)
            .map(word => ({
                text: word.label,
                value: word.metrics.totalAttempts > 0
                    ? Math.round(100 - (word.metrics.successRate * 100)) // Plus difficile = plus grand
                    : 1,
                category: word.category,
            }));
    }

    @Get('dashboard-summary')
    async getDashboardSummary() {
        const [gameStats, hardestWords, topPlayers] = await Promise.all([
            this.gameService.getGameStats(),
            this.wordService.getMostDifficultWords(5),
            this.userService.getTopPlayers(5),
        ]);

        return {
            gameStats: gameStats[0] || {totalGames: 0, avgTimeMs: 0, successRate: 0},
            hardestWords: (hardestWords || []).map(word => ({
                label: word.label,
                category: word.category,
                successRate: word.metrics.successRate,
            })), topPlayers: (topPlayers || []).map(user => ({
                username: user.username,
                totalGames: user.stats.totalGames,
                avgTime: user.stats.avgTime,
            })),
        };
    }

    @Get('model-performance-by-category')
    async getModelPerformanceByCategory() {
        const words = await this.wordService.getWordsWithMetrics();

        // Grouper par catégorie et calculer les métriques
        const categories = {};
        words.forEach(word => {
            if (!categories[word.category]) {
                categories[word.category] = {
                    totalAttempts: 0,
                    totalSuccess: 0,
                    words: []
                };
            }

            categories[word.category].totalAttempts += word.metrics.totalAttempts;
            categories[word.category].totalSuccess += word.metrics.totalSuccess;
            categories[word.category].words.push({
                label: word.label,
                successRate: word.metrics.successRate,
                totalAttempts: word.metrics.totalAttempts
            });
        });

        return Object.keys(categories).map(category => ({
            category,
            successRate: categories[category].totalAttempts > 0
                ? categories[category].totalSuccess / categories[category].totalAttempts
                : 0,
            totalAttempts: categories[category].totalAttempts,
            totalSuccess: categories[category].totalSuccess,
            words: categories[category].words
        }));
    }    @Get('model-performance-over-time')
    async getModelPerformanceOverTime(
        @Query('days') days: number = 30,
        @Query('category') category?: string,
        @Query('player') player?: string
    ) {
        const games = await this.gameService.getGameStatsByPeriod(days, category, player);

        // Grouper les jeux par date
        const dailyStats = {};

        games.forEach(game => {
            const date = new Date(game.date).toISOString().split('T')[0]; // Format YYYY-MM-DD

            if (!dailyStats[date]) {
                dailyStats[date] = {
                    date,
                    totalRounds: 0,
                    successfulRounds: 0,
                    totalGames: 0
                };
            }

            dailyStats[date].totalRounds += game.totalRounds || 0;
            dailyStats[date].successfulRounds += game.successfulRounds || 0;
            dailyStats[date].totalGames += game.totalGames || 0;
        });

        return Object.values(dailyStats).map((stat: any) => ({
            date: stat.date,
            successRate: stat.totalRounds > 0 ? stat.successfulRounds / stat.totalRounds : 0,
            totalGames: stat.totalGames,
            totalRounds: stat.totalRounds,
            successfulRounds: stat.successfulRounds
        })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    @Get('players')
    async getPlayersList() {
        const users = await this.userService.findAll();
        return users.map(user => user.username).sort();
    }
}
