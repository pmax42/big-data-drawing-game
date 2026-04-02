import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MatrixService {

  public matrixToImage(matrix: number[][], pixelSize = 1): string {
    const height = matrix.length;
    const width = matrix[0].length;

    const canvas = document.createElement('canvas');
    canvas.width = width * pixelSize;
    canvas.height = height * pixelSize;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Impossible de récupérer le contexte 2D');

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        ctx.fillStyle = matrix[y][x] === 1 ? '#000000' : '#FFFFFF';
        ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
      }
    }

    return canvas.toDataURL();
  }

}
