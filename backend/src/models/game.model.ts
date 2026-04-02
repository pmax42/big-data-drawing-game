import {Prop, Schema, SchemaFactory} from '@nestjs/mongoose';
import {HydratedDocument, Schema as MongooseSchema, Types} from 'mongoose';

export type GameDocument = HydratedDocument<Game>;
export type DrawingDocument = HydratedDocument<Drawing>;

// Schéma pour une tentative de devinette
@Schema({_id: false})
export class Attempt {
    @Prop({required: true})
    attemptNumber: number;

    @Prop({type: Date, default: Date.now})
    timestamp: Date;

    @Prop({required: true})
    prediction: string;

    @Prop({required: false})
    confidence?: number;
}


@Schema({_id: false})
export class RoundResult {
    @Prop({required: true})
    success: boolean;

    @Prop({required: true})
    timeMs: number;
}

// Schéma pour un round (une manche) de jeu
@Schema({_id: false})
export class Round {
    @Prop({type: MongooseSchema.Types.ObjectId, ref: 'Word', required: true})
    wordId: Types.ObjectId;

    @Prop({type: MongooseSchema.Types.ObjectId, ref: 'Drawing'})
    drawing: Types.ObjectId;

    @Prop({type: [Attempt], default: []})
    attempts: Attempt[];

    @Prop({type: RoundResult, required: true})
    result: RoundResult;

    @Prop({type: Number, default: 0})
    roundScore: number;
}

@Schema({timestamps: true})
export class Drawing {
    @Prop({type: Buffer })
    data: number[][] | Buffer;
}

// Schéma principal pour une partie
@Schema({timestamps: true})
export class Game {
    @Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'User',
        required: true
    })
    userId: Types.ObjectId;

    @Prop({type: Date, default: Date.now, required: true})
    startTime: Date;

    @Prop({type: Boolean, default: false, required: true})
    completed: boolean;

    @Prop({
        type: [Round],
        default: [],
        validate: [
            {
                validator: (rounds: Round[]) => rounds.length <= 5,
                message: 'Une partie ne peut pas avoir plus de 5 rounds'
            }
        ]
    })
    rounds: Round[];

    @Prop({type: Number, default: 0})
    gameScore: number;
}

export const GameSchema = SchemaFactory.createForClass(Game);
export const DrawingSchema = SchemaFactory.createForClass(Drawing);
