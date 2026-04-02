import { ConfigModule } from '@nestjs/config';

/**
 * Configuration du module de configuration
 */
export const configurationModule = ConfigModule.forRoot({
  isGlobal: true,
  envFilePath: '.env',
});
