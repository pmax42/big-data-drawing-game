import {Component, inject} from '@angular/core';
import {MatChipListbox, MatChipOption} from '@angular/material/chips';
import {FormArray, FormControl, ReactiveFormsModule} from '@angular/forms';
import {WordCategory} from '../../../service/word-query.service';
import {MatButton} from '@angular/material/button';
import {MatCheckbox} from '@angular/material/checkbox';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {CategoryPipe} from '../../../pipe/category.pipe';

@Component({
  selector: 'bdp-select-category',
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatCheckbox,
    CategoryPipe
  ],
  templateUrl: './select-category.component.html',
  styleUrl: './select-category.component.scss'
})
export class SelectCategoryComponent {
  private readonly _bottomSheetRef =
    inject<MatBottomSheetRef<SelectCategoryComponent>>(MatBottomSheetRef);

  protected readonly selectionForm = new FormArray<FormControl<boolean | null>>([]);
  protected readonly categories: string[] = Object.values(WordCategory);

  protected allSelected = true;

  constructor() {
    this.categories.forEach(category => this.selectionForm.push(new FormControl<boolean>(true)));
    this.selectionForm.valueChanges.pipe(takeUntilDestroyed()).subscribe((values)=>{
      this.allSelected = values.every(value => value === true);
    });
  }

  protected update(completed: boolean) {
    this.allSelected = completed;
    this.selectionForm.controls.forEach((control)=>control.setValue(completed));
  }


  public startGame(event: Event): void {
    this._bottomSheetRef.dismiss(this.allSelected? undefined: this.categories.filter((c,i) => this.selectionForm.controls.at(i)?.value));
    event.preventDefault();
  }
}
