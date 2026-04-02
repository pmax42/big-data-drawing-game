import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HashService } from './auth/services/hash.service';
import { configurationModule } from './config/configuration.module';
import { DatabaseModule } from './config/database.module';
import { UserModule } from './modules/user.module';
import { WordModule } from './modules/word.module';
import { GameModule } from './modules/game.module';
import { DataVisualizationModule } from './modules/data-visualization.module';
import { AuthModule } from './auth/auth.module';
import { SeederService } from './services/seeder.service';

@Module({
  imports: [
    // Configuration du module
    configurationModule,
    // Configuration de la base de données
    DatabaseModule,
    // Module d'authentification
    AuthModule,
    // Modules fonctionnels
    UserModule,
    WordModule,
    GameModule,
    DataVisualizationModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    HashService,
    SeederService,
  ],
})
export class AppModule {}
