import { Component, inject, DestroyRef, Signal, effect, signal, viewChild } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { MatButtonModule } from '@angular/material/button';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule, MatSelectionList } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NotesPageConfig } from '../../../log-play/features/log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { FieldInputDialog } from '../../../shared/ui/field-input-dialog/field-input-dialog';
import { IFieldInputDialogResult } from '../../../shared/ui/field-input-dialog/field-input-dialog.types';
import { AlertDialog } from '../../../shared/ui/alert-dialog/alert-dialog';
import { AddPlayer, DeletePlayer, FetchPlayers, UpdatePlayer } from '../../data-access/players/players.actions';
import { UserState } from '../../../shared/data-access/user/user.state';
import { IUser } from '../../../shared/data-access/user/user.types';
import { PlayersState } from '../../data-access/players/players.state';
import { AddPlayersToSessionPlay } from '../../../log-play/data-access/session-play/session-play.actions';

@Component({
    selector: 'app-players-list',
    templateUrl: './players-list.page.html',
    styleUrls: ['./players-list.page.scss'],
    imports: [
        MatButtonModule,
        MatToolbarModule,
        MatIconModule,
        MatListModule,
        MatProgressBarModule,
        RouterModule,
    ]
})
export class PlayersListPage {
    private router = inject(Router);
    private _route = inject(ActivatedRoute);
    private _store = inject(Store);
    private _dialog = inject(MatDialog);
    private _destroyRef = inject(DestroyRef);

    protected dialogRef!: MatDialogRef<FieldInputDialog, IFieldInputDialogResult>;
    private _authUser: Signal<IUser | null | undefined> = this._store.selectSignal(UserState.userState);
    protected $players = this._store.selectSignal(PlayersState.selectors.players);
    protected $selectedCount = signal(0);
    private _playerList = viewChild<MatSelectionList>('playerList');
    private _returnUrl: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected initialValue: any;
    private _navigationState: NotesPageConfig | null = null;

    constructor() {
        this._navigationState = injectNavigationState<NotesPageConfig>();

        this._returnUrl = this._navigationState?.returnUrl || '';
        this.initialValue = this._navigationState?.initialValue;

        effect(() => {
            const uid = this._authUser()?.uid;

            if (uid) {
                this._store.dispatch(new FetchPlayers(uid));
            }
        });
    }

    protected onPlayersSelectionChange(list: MatSelectionList): void {
        this.$selectedCount.set(list.selectedOptions.selected.length);
    }

    protected editSelectedHandler(): void {
        const list = this._playerList();
        const ownerUid = this._authUser()?.uid;
        if (!list || !ownerUid) return;

        const selected = list.selectedOptions.selected;
        if (selected.length !== 1) return;

        const playerId = selected[0].value as string;
        const player = this.$players()?.find((p) => p.uid === playerId);
        if (!player) return;

        this.dialogRef = this._dialog.open(FieldInputDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: 'Edit Player',
                value: player.playerName,
                uniqueId: player.uid,
                inputLabel: 'Player Name',
                inputPlaceholder: 'Enter name',
                applyButtonText: 'Save',
                cancelButtonText: 'Cancel',
            },
        });

        this.dialogRef.afterClosed().subscribe((result) => {
            if (result) {
                this._store.dispatch(new UpdatePlayer(ownerUid, playerId, result.value));
            }
        });
    }

    protected deleteSelectedHandler(): void {
        const list = this._playerList();
        const ownerUid = this._authUser()?.uid;
        if (!list || !ownerUid) return;

        const playerIds = list.selectedOptions.selected.map((o) => o.value as string);
        if (playerIds.length === 0) return;

        const message =
            playerIds.length === 1
                ? 'Delete this player?'
                : `Delete these ${playerIds.length} players?`;

        this._dialog
            .open(AlertDialog, {
                width: '375px',
                disableClose: true,
                data: {
                    title: playerIds.length === 1 ? 'Delete player' : 'Delete players',
                    message,
                    confirmButtonText: 'Delete',
                    cancelButtonText: 'Cancel',
                    confirmColor: 'warn',
                },
            })
            .afterClosed()
            .subscribe((confirmed) => {
                if (!confirmed) return;

                this._store.dispatch(new DeletePlayer(ownerUid, playerIds)).subscribe({
                    next: () => {
                        list.deselectAll();
                        this.$selectedCount.set(0);
                    },
                });
            });
    }

    protected onBackHandler() {
        const list = this._playerList();
        const selectedPlayerIds = list?.selectedOptions.selected.map((o) => o.value as string) ?? [];

        const selectedPlayers = (this.$players() ?? [])
            .filter((p) => selectedPlayerIds.includes(p.uid))
            .map((p) => ({ uid: p.uid, name: p.playerName }));

        if (selectedPlayers.length > 0) {
            this._store.dispatch(new AddPlayersToSessionPlay(selectedPlayers));
        }

        this.router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true,
        });
    }

    protected addPlayerHandler() {
        this.dialogRef = this._dialog.open(FieldInputDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: 'Add New Player',
                inputLabel: 'Player Name',
                inputPlaceholder: 'Enter name',
                applyButtonText: 'Add',
                cancelButtonText: 'Cancel'
            }
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this._store.dispatch(new AddPlayer(
                    this._authUser()?.uid || '', 
                    result.value)
                );
            }
        });
    }
}
