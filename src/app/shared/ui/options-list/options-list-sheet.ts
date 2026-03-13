import { Component, inject } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Store } from '@ngxs/store';
import { VariantState } from '../../data-access/variants/variant.state';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    styleUrls: ['./options-list-sheet.scss'],
    imports: [MatIconModule, MatButtonModule, MatBottomSheetModule, MatListModule, OptionsListContent],
})
export class OptionsListSheet  {
    public readonly data = inject<IOptionListData>(MAT_BOTTOM_SHEET_DATA);
    private readonly _store = inject(Store);

    protected $getVariantsForGame = this._store.select(VariantState.getVariantsForGame);
    protected $variants = this._store.select(VariantState.selectors.variants);

    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsListSheet>>(MatBottomSheetRef);

    protected onClose(): void {
        this._bottomSheetRef.dismiss();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._bottomSheetRef.dismiss(item);
    }

    protected onAdd(): void {
        this._bottomSheetRef.dismiss({ action: 'ADD_VARIANT' });
    }
}
