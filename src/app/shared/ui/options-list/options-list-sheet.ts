import { Component, inject, OnInit } from '@angular/core';
import { MAT_BOTTOM_SHEET_DATA, MatBottomSheetModule, MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatListModule } from '@angular/material/list';
import { OptionsListContent } from './options-list-content';
import { IOptionsListContent } from './options-list-content.types';
import { IOptionListData } from './option-list.types';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AddVariantDialog } from './add-variant/add-variant-dialog';
import { Store } from '@ngxs/store';
import { AddVariant } from '../../data-access/variants/variant.actions';
import { EVariantSource, EVariantType } from '../../data-access/variants/variant.types';
import { VariantState } from '../../data-access/variants/variant.state';

@Component({
    selector: 'app-options-list-sheet',
    templateUrl: 'options-list-sheet.html',
    styleUrls: ['./options-list-sheet.scss'],
    imports: [MatIconModule, MatButtonModule, MatBottomSheetModule, MatListModule, OptionsListContent],
})
export class OptionsListSheet implements OnInit  {
    public readonly data = inject<IOptionListData>(MAT_BOTTOM_SHEET_DATA);

    private readonly _dialog = inject(MatDialog);
    private readonly _store = inject(Store);

    protected dialogRef!: MatDialogRef<AddVariantDialog, string>;
    protected $getVariantsForGame = this._store.select(VariantState.getVariantsForGame);
    protected $variants = this._store.select(VariantState.selectors.variants);

    ngOnInit(): void {
        this.$variants.subscribe(variants => {
            console.log(variants);
        });
    }
    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsListSheet>>(MatBottomSheetRef);

    protected onClose(): void {
        this._bottomSheetRef.dismiss();
    }

    protected onItemSelected(item: IOptionsListContent): void {
        this._bottomSheetRef.dismiss(item);
    }

    protected onAdd(): void {
        this.dialogRef =this._dialog.open(AddVariantDialog, {
            data: {
                type: EVariantType.MODULE,
                source: EVariantSource.EXPANSION
            }
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this._store.dispatch(new AddVariant(
                    this.data.gameId,
                    result,
                    EVariantType.MODULE,
                    EVariantSource.EXPANSION
                ));
            }
        });
    }
}
