import { Module, Logger } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

/**
 * Module de connexion à la base de données MongoDB
 */
@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const logger = new Logger('DatabaseModule');
        const uri = configService.get<string>('MONGODB_URI');
        
        if (!uri) {
          throw new Error('MONGODB_URI n\'est pas défini dans le fichier .env');
        }
        
        logger.log(`Connexion à MongoDB avec URI: ${uri.replace(/mongodb\+srv:\/\/([^:]+):[^@]+@/, 'mongodb+srv://$1:****@')}`);
        
        return {
          uri,
          retryAttempts: 5,
          retryDelay: 3000,
          connectionFactory: (connection) => {
            connection.on('connected', () => {
              logger.log('MongoDB connecté avec succès');
            });
            connection.on('disconnected', () => {
              logger.warn('MongoDB déconnecté');
            });
            connection.on('error', (error) => {
              logger.error(`Erreur de connexion MongoDB: ${error.message}`, error.stack);
              
              // Informations détaillées pour les erreurs de connexion
              if (error.name === 'MongoServerSelectionError') {
                logger.error('Erreur de sélection de serveur MongoDB. Vérifiez que votre adresse IP est autorisée dans MongoDB Atlas.');
              }
            });
            connection.plugin(require('mongoose-paginate-v2'));
            return connection;
          },
        };
      },
    }),
  ],
})
export class DatabaseModule {}
