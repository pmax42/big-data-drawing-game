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
  UseGuards,
  Logger
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GameService } from '../services/game.service';
import {Drawing, Game, Round } from '../models/game.model';
import { WordService } from '../services/word.service';
import { Word, WordCategory } from '../models/word.model';
import { Types } from 'mongoose';
import {DrawingService} from "../services/drawing.service";
import {createCanvas, loadImage} from "canvas";
import {JwtAuthGuard} from "../auth/guards/jwt-auth.guard";

interface DrawingDocument extends Drawing {
  _id: Types.ObjectId | string;
}

@ApiTags('drawing')
@Controller('drawing')
@UseGuards(JwtAuthGuard)
export class DrawingController {
  constructor(
    private readonly drawingService: DrawingService,
  ) {}

  @Get(':id')
  async findById(@Param('id') id: string): Promise<number[][]> {
    const drawing = await this.drawingService.findById(id);
    if (!drawing) {
      throw new NotFoundException(`Drawing with ID ${id} not found`);
    }

    const buffer = drawing.data as Buffer;
    const targetSize = 400;
    if (buffer.length ===0){
      return [];
    }
    const image = await loadImage(buffer);

    const canvas = createCanvas(targetSize, targetSize);
    const ctx = canvas.getContext('2d');

    ctx.drawImage(image, 0, 0, targetSize, targetSize);

    const imageData = ctx.getImageData(0, 0, targetSize, targetSize).data;

    const matrix: number[][] = [];
    for (let y = 0; y < targetSize; y++) {
      const row: number[] = [];
      for (let x = 0; x < targetSize; x++) {
        const index = (y * targetSize + x) * 4;
        const r = imageData[index];
        row.push(r < 128 ? 1 : 0);
      }
      matrix.push(row);
    }

    return matrix;
  }

  @Put(':id')
  async update(
      @Param('id') id: string,
      @Body() updateDrawingDto: number[][],
  ): Promise<Drawing> {
    const updatedDrawing = await this.drawingService.update(id, updateDrawingDto);
    if (!updatedDrawing) {
      throw new NotFoundException(`Drawing with ID ${id} not found`);
    }
    return updatedDrawing;
  }

}
