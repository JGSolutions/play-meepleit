import { Component, computed, inject, Signal } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { IEmptyState, IOptionListData } from './option-list.types';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { EVariantType } from '../../data-access/variants/variant.types';
import { IVariantList } from './variant-list/variant-list.types';
import { VariantList } from './variant-list/variant-list';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    styleUrls: ['./options-list-sheet.scss'],
    imports: [MatIconModule, MatButtonModule, MatBottomSheetModule, MatListModule, VariantList],
})
export class OptionsListSheet  {
    public readonly data = inject<IOptionListData>(MAT_BOTTOM_SHEET_DATA);

    protected $emptyMessage: Signal<IEmptyState> = computed(() => {
        switch (this.data.variantType.type) {
            case EVariantType.FACTION:
                return {
                    icon: 'rocket_launch',
                    title: 'No Faction(s) Available',
                    message: 'You may add new factions.'
                };
            case EVariantType.MODULE:
                return {
                    icon: 'extension_off',
                    title: 'No Expansion(s) Available',
                    message: 'You may add expansions.' };
            default:
                return {
                    icon: 'extension_off',
                    title: 'No Expansion(s) Available',
                    message: 'You may add expansions.'
                };
        }
    });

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
