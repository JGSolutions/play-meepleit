import {Component, inject} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { IAddVariantDialogData } from './add-variant-dialog.types';

@Component({
    selector: 'app-add-variant-dialog',
    styleUrl: 'add-variant-dialog.scss',
    templateUrl: 'add-variant-dialog.html',
    imports: [
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        FormsModule,
        MatButtonModule
    ]
})
export class AddVariantDialog {
    readonly dialogRef = inject(MatDialogRef<AddVariantDialog>);
    readonly data = inject<IAddVariantDialogData>(MAT_DIALOG_DATA);

    protected variantName = '';

    protected cancel(): void {
        this.dialogRef.close();
    }

    protected apply(): void {
        if (!this.variantName) return;
        this.dialogRef.close(this.variantName);
    }
}
