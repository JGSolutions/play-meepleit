import { Component, inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    imports: [MatBottomSheetModule, MatListModule, OptionsListContent],
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                height: 100%;
            }
            
            app-options-list-content {
                flex: 1 1 0;
                min-height: 0;
                overflow: hidden;
                display: flex;
                flex-direction: column;
            }
        `,
    ],
})
export class OptionsListSheet {
    public readonly data = inject<IOptionListData>(MAT_BOTTOM_SHEET_DATA);
    
    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsListSheet>>(MatBottomSheetRef);

    protected onClose(): void {
        this._bottomSheetRef.dismiss();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._bottomSheetRef.dismiss(item);
    }
}
