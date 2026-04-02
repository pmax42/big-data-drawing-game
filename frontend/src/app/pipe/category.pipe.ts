import { Pipe, PipeTransform } from '@angular/core';
import {categoryMap} from './class-word.pipe';

@Pipe({
  name: 'category'
})
export class CategoryPipe implements PipeTransform {

  public transform(value: string): string {
    return categoryMap[value] ?? value;
  }

}
