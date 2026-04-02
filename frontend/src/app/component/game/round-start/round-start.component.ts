import { Component, inject } from '@angular/core';
import {MAT_BOTTOM_SHEET_DATA, MatBottomSheetRef} from '@angular/material/bottom-sheet';
import {MatButton} from '@angular/material/button';
import {ClassWordPipe} from "../../../pipe/class-word.pipe";

@Component({
  selector: 'bdp-round-start',
    imports: [
        MatButton,
        ClassWordPipe
    ],
  templateUrl: './round-start.component.html',
  styleUrl: './round-start.component.scss'
})
export class RoundStartComponent {
  private readonly _bottomSheetRef =
    inject<MatBottomSheetRef<RoundStartComponent>>(MatBottomSheetRef);

  protected readonly data = inject(MAT_BOTTOM_SHEET_DATA);


  public startGame(event: Event): void {
    this._bottomSheetRef.dismiss();
    event.preventDefault();
  }
}
