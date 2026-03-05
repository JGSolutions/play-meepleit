import { Component, computed, effect, inject, Signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { RemoveSelectedExpansion, ResetSearchResults, SearchGame, SetSessionPlayByProperty } from '../../data-access/session-play/session-play.actions';
import { ISelectedExpansion, PlayFlowStep } from '../../data-access/session-play/session-play.types';
import { Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatChipsModule} from '@angular/material/chips';
import { FetchVariants } from '../../../shared/data-access/variants/variant.actions';
import { SearchInput } from '../../../shared/ui/search-input/search-input';
import { FetchExpansionById } from '../../../shared/data-access/expansion/expansion.actions';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';

@Component({
    selector: 'app-log-expansion',
    templateUrl: './log-expansion.page.html',
    styleUrls: ['./log-expansion.page.scss'],
    imports: [
    MatButtonModule,
    MatIconModule,
    GameItem,
    SearchInput,
    MatToolbarModule,
    MatChipsModule
]
})
export class LogExpansionPage {
    private _store = inject(Store);
    private _router = inject(Router);
    private _titleService = inject(Title);
    private _dialog = inject(MatDialog);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    protected $combinedFactionsForGameAndExpansions = this._store.selectSignal(SessionPlayState.combinedFactionsForGameAndExpansions);
    protected $combinedScenariosForGameAndExpansions = this._store.selectSignal(SessionPlayState.combinedScenariosForGameAndExpansions);
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $expansionsForGameById = this._store.selectSignal(SessionPlayState.expansionsForGameById);
    protected $gg = this._store.selectSignal(ExpansionState.expansionsById);
    protected $expansionsForGame = this._store.selectSignal(SessionPlayState.expansionsForGame);
    protected $searchedGameResults = this._store.selectSignal(SessionPlayState.selectors.searchedGameResults);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;

    protected $selectedExpansionList: Signal<ISelectedExpansion[]> = computed(() => {
        const selectedExpansions = this.$selectedLogPlay()?.expansionIds;
        const expansionsById = this.$expansionsForGameById();

        if (!selectedExpansions || !expansionsById) {
            return [];
        }
        console.log('gg', this.$gg());
        console.log('expansionsById', expansionsById);
        return selectedExpansions.map((id) => ({
            id,
            name: expansionsById[id]?.name
        }));
    });

    constructor() {
        this._titleService.setTitle('Select Expansion');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/log-play/search';

        effect(() => {
            const expansionIds = this.$selectedLogPlay()?.expansionIds;
            const expansionsById = this.$gg();

            if (expansionIds) {
                expansionIds.forEach((id) => {
                    if (!expansionsById[id]) {
                        this._store.dispatch(new FetchExpansionById(id));
                    }
                });
            }
        });
    }

    protected handleSkip(): void {
        const resolvedStep = this._resolveNextStep(
            this.$combinedFactionsForGameAndExpansions(),
            this.$combinedScenariosForGameAndExpansions()
        );
        this._navigateToStep(resolvedStep);
    }

    protected searchHander(query: string): void {
        this._store.dispatch(new SearchGame(query, 'boardgameexpansion'));
    }

    protected onSearchClear(): void {
        this._store.dispatch(new ResetSearchResults());
    }

    protected handleItem(gameId: string): void {
        this._openDialog('200ms', '200ms');

        this._store.dispatch([
            new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', [gameId], 'expansionIds'),
            new FetchVariants(gameId),
            new FetchExpansionById(gameId)
        ]).subscribe(() => {
            if (this.dialogRef) {
                this.dialogRef.close();
            }

            const resolvedStep = this._resolveNextStep(
                this.$combinedFactionsForGameAndExpansions(),
                this.$combinedScenariosForGameAndExpansions()
            );

            this._navigateToStep(resolvedStep);
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    private _resolveNextStep(factions: string[], scenarios: string[]) {
        if (factions.length > 0) {
            return 'faction';
        }

        if (scenarios.length > 0) {
            return 'scenario';
        }

        return 'summary';
    }

    private _navigateToStep(step: PlayFlowStep) {
        const state = {
            returnUrl: '/log-play/expansion',
            previousReturnUrl: this._navigationState?.returnUrl
        };

        switch (step) {
            case 'faction':
                this._router.navigate(['/', 'log-play', 'faction'], { state });
                break;
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario'], { state });
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary'], { state });
        }
    }

    private _openDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        this.dialogRef = this._dialog.open(LoadingDialog, {
            width: '375px',
            disableClose: true,
            data: { label: 'Fetching game data...' },
            enterAnimationDuration,
            exitAnimationDuration,
        });
    }

    protected removeSelectedExpansion(id: string) {
        this._store.dispatch(new RemoveSelectedExpansion(id));
    }
}
