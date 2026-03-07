import { Component, inject } from '@angular/core';
import { MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { OptionsListContent } from './options-list-content';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    imports: [MatBottomSheetModule, MatListModule, OptionsListContent],
})
export class OptionsListSheet {
    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsListSheet>>(MatBottomSheetRef);

    protected onClose(): void {
        this._bottomSheetRef.dismiss();
    }
}
