import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'twoDecimal' })
export class TwoDecimalPipe implements PipeTransform {
  transform(value: number | undefined | null): string {
    if (value === undefined || value === null || isNaN(value)) return '0.00';
    return value.toFixed(2);
  }
}
