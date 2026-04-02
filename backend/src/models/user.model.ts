import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

// Enum pour les rôles utilisateur
export enum UserRole {
  PLAYER = 'player',
  ADMIN = 'admin',
}

// Sous-schéma pour les statistiques
@Schema({ _id: false })
class UserStats {
  @Prop({ default: 0 })
  totalGames: number;

  @Prop({ default: 0 })
  avgTime: number;

  @Prop({ default: 0 })
  totalScore: number;

  @Prop({ default: 0 })
  highScore: number;

  @Prop({ default: 0 })
  averageScorePerGame: number;

  @Prop({ default: 0 })
  totalSuccessfulRounds: number;

  @Prop({ default: 0 })
  totalRoundsPlayed: number;

  @Prop({ default: 0 })
  winRate: number;
}

const UserStatsSchema = SchemaFactory.createForClass(UserStats);

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  username: string;

  @Prop({ required: true })
  hashPassword: string;

  @Prop({
    type: String,
    enum: Object.values(UserRole),
    default: UserRole.PLAYER
  })
  roles: UserRole;

  @Prop({type: MongooseSchema.Types.ObjectId, ref: 'Drawing', default: undefined})
  profilePicture?:string;

  @Prop({ type: UserStatsSchema, default: () => ({}) })
  stats: UserStats;
}

export const UserSchema = SchemaFactory.createForClass(User);
