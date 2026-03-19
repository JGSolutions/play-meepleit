import { Component, inject, DestroyRef } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ManageGameFeaturesDialog } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog';
import { IManageGameFeaturesDialogResult } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog.types';

@Component({
    selector: 'app-players-list',
    templateUrl: './players-list.page.html',
    styleUrls: ['./players-list.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        RouterModule,
    ]
})
export class PlayersListPage {
    private router = inject(Router);
    private _route = inject(ActivatedRoute);
    private _store = inject(Store);
    private _dialog = inject(MatDialog);
    private _destroyRef = inject(DestroyRef);

    protected dialogRef!: MatDialogRef<ManageGameFeaturesDialog, IManageGameFeaturesDialogResult>;

    private _returnUrl: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected initialValue: any;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();

        this._returnUrl = this._navigationState?.returnUrl || '';
        this.initialValue = this._navigationState?.initialValue;
    }

    protected onBackHandler() {
        this.router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }
}
