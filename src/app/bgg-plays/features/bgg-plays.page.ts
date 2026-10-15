import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule, MatSelectionList } from '@angular/material/list';
import { DatePipe } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Store } from '@ngxs/store';
import { ImportPlaysState } from '../data-access/import-plays/import-plays.state';
import { formatDate, previousDays } from '../../shared/utils/date.utls';
import { IImportedPlay } from '../data-access/import-plays/import-plays.types';
import { ClearSelectedState, GetAlreadyImportedBggIds, GetBoardGameInfo, ImportBggPlays, ImportSelectedPlays, ResetImportState, SetBggUsername, SetSelectedBggPlays } from '../data-access/import-plays/import-plays.actions';
import { BggUsername } from '../ui/bgg-username';
import { ScrollOpacityDirective } from '../../shared/directives/scroll-opacity.directive';
import { UserState } from '../../shared/data-access/user/user.state';
import { filter } from 'rxjs';
import { RouterModule } from '@angular/router';
import { SearchInput } from '../../shared/ui/search-input/search-input';

@Component({
    selector: 'app-bgg-plays',
    standalone: true,
    imports: [
        MatToolbarModule,
        RouterModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatProgressSpinnerModule,
        MatProgressBarModule,
        MatDividerModule,
        MatListModule,
        FormsModule,
        ReactiveFormsModule,
        DatePipe,
        ScrollOpacityDirective,
        BggUsername,
        MatSnackBarModule,
        SearchInput
    ],
    templateUrl: './bgg-plays.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './bgg-plays.page.scss'
})
export class BggPlaysPage {
    private titleService = inject(Title);
    private _store = inject(Store);
    private _snackBar = inject(MatSnackBar);

    public isSyncing = this._store.selectSignal(ImportPlaysState.selectors.isSyncing);
    public bggUsernameFromState = this._store.selectSignal(ImportPlaysState.selectors.bggUsername);
    public $importedPlays = this._store.selectSignal(ImportPlaysState.importedPlaysFromBGG);
    public $selectedCount = this._store.selectSignal(ImportPlaysState.selectors.selectedBggPlays);
    public selectedPlaysLogPlay$ = this._store.select(ImportPlaysState.selectedPlaysLogPlay);
    public boardGameInfo$ = this._store.select(ImportPlaysState.selectors.boardGameInfo);
    public $gameFilterValue = signal('');

    private _user$ = this._store.select(UserState.userState);

    public $filteredPlays = computed(() => {
        const filterText = this.$gameFilterValue().toLowerCase();
        const plays = this.$importedPlays();
        if (!filterText || !plays) return plays;
        return plays.filter(p => p.gameName.toLowerCase().includes(filterText));
    });

    constructor() {
        this.titleService.setTitle('Import BGG Plays - MeepleIt');

        this._user$.pipe(
            filter(user => !!user),
            takeUntilDestroyed()
        ).subscribe(user => {
            this._store.dispatch(new GetAlreadyImportedBggIds(user?.uid || ''));
        });
    }

    protected comparePlays(p1: IImportedPlay, p2: IImportedPlay): boolean {
        return p1 && p2 ? p1.bggPlayId === p2.bggPlayId : p1 === p2;
    }

    protected onSyncPlays(username: string) {
        if (!username) return;

        const previous = previousDays(100000);

        this._store.dispatch([
            new SetBggUsername(username),
            new ImportBggPlays(
                username,
                formatDate(previous.start),
                formatDate(previous.end)
            )
        ]);
    }

    protected onReset() {
        this._store.dispatch(new ResetImportState());
        this.$gameFilterValue.set('');
    }

    protected searchHandler(query: string): void {
        this.$gameFilterValue.set(query);
    }

    protected onPlaysSelectionChange(playsList: MatSelectionList) {
        const selectedOptions = playsList.selectedOptions.selected.map(option => option.value);

        const gameIds = selectedOptions.map(option => option.bggId.toString());
        const playIds = selectedOptions.map(option => option.bggPlayId.toString());

        this._store.dispatch(new GetBoardGameInfo(gameIds)).subscribe(() => {
            this._store.dispatch(new SetSelectedBggPlays(playIds));
        });
    }

    protected onImportSelectedPlays() {
        const plays = this._store.selectSnapshot(ImportPlaysState.selectedPlaysLogPlay);
        const user = this._store.selectSnapshot(UserState.userState);

        this._store.dispatch(new ImportSelectedPlays(plays ?? [])).subscribe({
            next: () => {
                this._store.dispatch([
                    new GetAlreadyImportedBggIds(user?.uid || ''),
                    new ClearSelectedState()
                ]);
                this._snackBar.open('Plays imported successfully!', 'Dismiss', { duration: 3000 });
            },
            error: () => this._snackBar.open('Failed to import plays', 'Dismiss', { duration: 5000 })
        });
    }
}
