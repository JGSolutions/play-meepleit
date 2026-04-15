import { Component, computed, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { Logo } from '../../shared/ui/logo/logo';
import { CollapsibleToolbarDirective } from '../../shared/directives/collapsible-toolbar.directive';
import { Store } from '@ngxs/store';
import { ImportPlaysState } from '../data-access/import-plays/import-plays.state';
import { formatDate, previousDays } from '../../shared/utils/date.utls';
import { ImportBggPlays, ResetImportState, SetBggUsername } from '../data-access/import-plays/import-plays.actions';

@Component({
    selector: 'app-bgg-plays',
    standalone: true,
    imports: [
        CommonModule,
        MatToolbarModule,
        MatIconModule,
        MatButtonModule,
        MatFormFieldModule,
        MatInputModule,
        MatAutocompleteModule,
        MatProgressSpinnerModule,
        MatProgressBarModule,
        MatDividerModule,
        FormsModule,
        ReactiveFormsModule,
        Logo,
        CollapsibleToolbarDirective
    ],
    templateUrl: './bgg-plays.page.html',
    styleUrl: './bgg-plays.page.scss'
})
export class BggPlaysPage {
    private titleService = inject(Title);
    private store = inject(Store);

    public bggUsername = signal('');
    public isSyncing = this.store.selectSignal(ImportPlaysState.selectors.isSyncing);
    public bggUsernameFromState = this.store.selectSignal(ImportPlaysState.selectors.bggUsername);
    public $importedPlays = this.store.selectSignal(ImportPlaysState.importedPlaysFromBGG);
    public $uniqueGames = this.store.selectSignal(ImportPlaysState.getUniqueGames);

    // Game filter
    public gameFilterControl = new FormControl<{ id: string; gameName: string } | string | null>(null);
    private $selectedGame = signal<{ id: string; gameName: string } | null>(null);
    private $gameFilterValue = toSignal(this.gameFilterControl.valueChanges, { initialValue: null });

    public $filteredGameOptions = computed(() => {
        const input = this.$gameFilterValue();
        const games = this.$uniqueGames() ?? [];
        if (!input || typeof input !== 'string') return games;
        const search = input.toLowerCase();
        return games.filter(g => g.gameName.toLowerCase().includes(search));
    });

    public $filteredPlays = computed(() => {
        const selected = this.$selectedGame();
        const plays = this.$importedPlays();
        if (!selected || !plays) return plays;
        return plays.filter(p => p.bggId === selected.id);
    });

    constructor() {
        this.titleService.setTitle('Import BGG Plays - Meepleit');
    }

    public displayGameName(game: { id: string; gameName: string } | null): string {
        return game?.gameName ?? '';
    }

    public onGameSelected(event: MatAutocompleteSelectedEvent): void {
        this.$selectedGame.set(event.option.value);
    }

    public clearGameFilter(): void {
        this.gameFilterControl.setValue(null);
        this.$selectedGame.set(null);
    }

    protected onSyncPlays() {
        if (!this.bggUsername()) return;

        const previous = previousDays(100000);

        this.store.dispatch([
            new SetBggUsername(this.bggUsername()),
            new ImportBggPlays(
                this.bggUsername(),
                formatDate(previous.start),
                formatDate(previous.end)
            )
        ]);
    }

    public onReset() {
        this.store.dispatch(new ResetImportState());
        this.bggUsername.set('');
        this.clearGameFilter();
    }
}
