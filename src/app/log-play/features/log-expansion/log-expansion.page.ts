import { Component, computed, inject, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button'
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { RemoveSelectedExpansion, SetSelectedExpansion } from '../../data-access/session-play/session-play.actions';
import { ISelectedExpansion, PlayFlowStep } from '../../data-access/session-play/session-play.types';
import { Router, RouterLink } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { LoadingDialog } from '../../../shared/ui/loading-dialog/loading-dialog';
import { MatChipsModule} from '@angular/material/chips';
import { FetchVariants } from '../../../shared/data-access/variants/variant.actions';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
@Component({
    selector: 'app-log-expansion',
    templateUrl: './log-expansion.page.html',
    styleUrls: ['./log-expansion.page.scss'],
    imports: [
    MatButtonModule,
    MatIconModule,
    GameItem,
    MatToolbarModule,
    RouterLink,
    MatChipsModule
]
})
export class LogExpansionPage {
    private _store = inject(Store);
    private _router = inject(Router);
    private _titleService = inject(Title);
    private _dialog = inject(MatDialog);

    protected $combinedFactionsForGameAndExpansions = this._store.selectSignal(SessionPlayState.combinedFactionsForGameAndExpansions);
    protected $combinedScenariosForGameAndExpansions = this._store.selectSignal(SessionPlayState.combinedScenariosForGameAndExpansions);
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $expansionsByGameId = this._store.selectSignal(ExpansionState.selectors.expansionsByGameId);
    protected $expansionsForGameById = this._store.selectSignal(SessionPlayState.expansionsForGameById);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    protected dialogRef!: MatDialogRef<LoadingDialog, any>;

    protected $expansionList: Signal<ISelectedExpansion[]> = computed(() => {
        const selectedExpansions = this.$selectedLogPlay()?.expansionIds;
        const expansionsById = this.$expansionsForGameById();

        if (!selectedExpansions) {
            return [];
        }

        return selectedExpansions.map((id) => ({
            id,
            yearPublished: expansionsById[id].yearPublished,
            image: expansionsById[id].image,
            name: expansionsById[id].name
        }));
    });

    constructor() {
        this._titleService.setTitle('Select Expansion');
    }

    protected handleSkip(): void {
        const resolvedStep = this._resolveNextStep(
            this.$combinedFactionsForGameAndExpansions(),
            this.$combinedScenariosForGameAndExpansions()
        );
        this._navigateToStep(resolvedStep);
    }

    protected handleItem(gameId: string): void {
        this._openDialog('200ms', '200ms');

        this._store.dispatch([
            new SetSelectedExpansion([gameId]),
            new FetchVariants(gameId)
        ]).subscribe(() => {
            if (this.dialogRef) {
                this.dialogRef.close();
            }

            const resolvedStep = this._resolveNextStep(this.$combinedFactionsForGameAndExpansions(), this.$combinedScenariosForGameAndExpansions());

            this._navigateToStep(resolvedStep);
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
        switch (step) {
            case 'faction':
                this._router.navigate(['/', 'log-play', 'faction']);
                break;
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario']);
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary']);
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
