import {Component, inject} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { IManageGameFeaturesDialogData } from './manage-game-features-dialog.types';

@Component({
    selector: 'app-manage-game-features-dialog',
    styleUrl: 'manage-game-features-dialog.scss',
    templateUrl: 'manage-game-features-dialog.html',
    imports: [MatDialogModule]
})
export class ManageGameFeaturesDialog {
    readonly dialogRef = inject(MatDialogRef<ManageGameFeaturesDialog>);
    readonly data = inject<IManageGameFeaturesDialogData>(MAT_DIALOG_DATA);
}
