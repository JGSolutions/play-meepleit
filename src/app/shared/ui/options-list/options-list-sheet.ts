import { Component, computed, inject, Signal, ChangeDetectionStrategy } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { IEmptyState, IOptionListData, getEmptyState } from './option-list.types';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IVariantList } from './variant-list/variant-list.types';
import { VariantList } from './variant-list/variant-list';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    styleUrls: ['./options-list-sheet.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatIconModule, MatButtonModule, MatBottomSheetModule, MatListModule, VariantList],
})
export class OptionsListSheet  {
    public readonly data = inject<IOptionListData>(MAT_BOTTOM_SHEET_DATA);

    protected $emptyMessage: Signal<IEmptyState> = computed(() => getEmptyState(this.data.variantType.type));

    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsListSheet>>(MatBottomSheetRef);

    protected onClose(): void {
        this._bottomSheetRef.dismiss();
    }

    protected onItemSelected(item: IVariantList): void {
        this._bottomSheetRef.dismiss(item);
    }

    protected onAdd(): void {
        this._bottomSheetRef.dismiss({ action: 'ADD_VARIANT' });
    }
}
