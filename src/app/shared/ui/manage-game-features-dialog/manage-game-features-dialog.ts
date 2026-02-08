import {Component, inject} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { IManageGameFeaturesDialogData } from './manage-game-features-dialog.types';

@Component({
    selector: 'app-manage-game-features-dialog',
    styleUrl: 'manage-game-features-dialog.scss',
    templateUrl: 'manage-game-features-dialog.html',
    imports: [
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        FormsModule,
        MatButtonModule
    ]
})
export class ManageGameFeaturesDialog {
    readonly dialogRef = inject(MatDialogRef<ManageGameFeaturesDialog>);
    readonly data = inject<IManageGameFeaturesDialogData>(MAT_DIALOG_DATA);

    protected featureName = this.data.value || '';

    protected cancel(): void {
        this.dialogRef.close();
    }

    protected apply(): void {
        this.dialogRef.close({
            featureName: this.featureName,
            oldFeatureName: this.data.value ?? undefined,
            gameId: this.data.gameId
        });
    }
}
