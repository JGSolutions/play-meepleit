import { ChangeDetectionStrategy, Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ShareButtons } from 'ngx-sharebuttons/buttons';

@Component({
    selector: 'app-social-share-dialog-component',
    templateUrl: './social-share-dialog.component.html',
    styleUrls: ['./social-share-dialog.component.scss'],
    imports: [
      MatButtonModule,
      MatDialogModule,
      ShareButtons
    ],
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SocialShareDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<SocialShareDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: {title: string, message: string, url: string}
    ) {}

    // protected agree() {
    //     this.dialogRef.close('yes');
    // }
}
