import {Component, inject, ChangeDetectionStrategy} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { IFieldInputDialogData } from './field-input-dialog.types';

@Component({
    selector: 'app-field-input-dialog',
    styleUrl: 'field-input-dialog.scss',
    templateUrl: 'field-input-dialog.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        FormsModule,
        MatButtonModule
    ]
})
export class FieldInputDialog {
    readonly dialogRef = inject(MatDialogRef<FieldInputDialog>);
    readonly data = inject<IFieldInputDialogData>(MAT_DIALOG_DATA);

    protected fieldValue = this.data.value || '';

    protected cancel(): void {
        this.dialogRef.close();
    }

    protected apply(): void {
        this.dialogRef.close({
            value: this.fieldValue,
            uniqueId: this.data.uniqueId
        });
    }
}
