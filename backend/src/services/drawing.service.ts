import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Word, WordDocument, WordCategory } from '../models/word.model';
import {Drawing, DrawingDocument} from "../models/game.model";
import {createCanvas} from "canvas";

@Injectable()
export class DrawingService {
  constructor(@InjectModel(Drawing.name) private drawingModel: Model<DrawingDocument>) {}
  async findById(id: string): Promise<Drawing | null> {
    return this.drawingModel.findById(id).exec();
  }

  async generateEmptyDrawings(count: number): Promise<DrawingDocument[]> {
    const emptyBuffer = Buffer.alloc(0); // buffer vide

    const drawingsToInsert = Array.from({ length: count }).map(() => ({
      data: emptyBuffer,
    }));

    return this.drawingModel.insertMany(drawingsToInsert);
  }

  async update(id: string, updateDrawingDto: number[][]): Promise<Drawing | null> {
    return this.drawingModel.findByIdAndUpdate(id, {data: this.matrixToPngBuffer(updateDrawingDto)}, { new: true }).exec();
  }

  public matrixToPngBuffer(matrix: number[][], size = 400): Buffer {
    const rows = matrix.length;
    const cols = matrix[0].length;

    const cellWidth = size / cols;
    const cellHeight = size / rows;

    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (matrix[y][x] === 1) {
          ctx.fillStyle = '#000000';
          ctx.fillRect(x * cellWidth, y * cellHeight, cellWidth, cellHeight);
        }
      }
    }

    return canvas.toBuffer('image/png');
  }
}
