import { Component, computed, inject, Signal, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { IEmptyState, IOptionListData, getEmptyState } from './option-list.types';
import { MatIconModule } from '@angular/material/icon';
import { IVariantList } from './variant-list/variant-list.types';
import { VariantList } from './variant-list/variant-list';
@Component({
    selector: 'app-options-list-dialog',
    templateUrl: 'options-list-dialog.html',
    imports: [MatDialogModule, MatButtonModule, MatIconModule, VariantList],
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrls: ['./options-list-dialog.scss'],
})
export class OptionsListDialog {
    public readonly data = inject<IOptionListData>(MAT_DIALOG_DATA);
    private readonly _dialogRef = inject(MatDialogRef<OptionsListDialog>);

    protected $emptyMessage: Signal<IEmptyState> = computed(() => getEmptyState(this.data.variantType.type));

    protected onClose(): void {
        this._dialogRef.close();
    }

    protected onItemSelected(item: IVariantList): void {
        this._dialogRef.close(item);
    }

    protected onAdd(): void {
        this._dialogRef.close({ action: 'ADD_VARIANT' });
    }
}
