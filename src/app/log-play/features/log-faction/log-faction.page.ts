import { Component, computed, inject, Signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameFeatureItem } from '../../../shared/ui/game-feature-item/game-feature-item';
import { AddFaction, EditFaction, SetSelectFaction } from '../../data-access/session-play/session-play.actions';
import { PlayFlowStep } from '../../data-access/session-play/session-play.types';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ManageGameFeaturesDialog } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog';
import { IManageGameFeaturesDialogResult } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog.types';

@Component({
    selector: 'app-log-faction',
    templateUrl: './log-faction.page.html',
    styleUrls: ['./log-faction.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, GameFeatureItem, MatIconModule, RouterModule],
})
export class LogFactionPage {
    private _titleService = inject(Title);
    private _router = inject(Router);
    private _store = inject(Store);
    private _dialog = inject(MatDialog);

    protected $gameFeatureDetails = this._store.selectSignal(SessionPlayState.selectors.gameFeatureDetails);
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $scenariosForSelectedGame = this._store.selectSignal(SessionPlayState.scenariosForSelectedGame);
    protected $expansionsApi = this._store.selectSignal(SessionPlayState.selectors.expansionsApi);
    protected $expansionsById = this._store.selectSignal(SessionPlayState.expansionsById);
    protected dialogRef!: MatDialogRef<ManageGameFeaturesDialog, IManageGameFeaturesDialogResult>;

    protected baseGameFactions: Signal<string[]> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlay = this.$selectedLogPlay();

        if (!gameFeatureDetails || !selectedLogPlay || !selectedLogPlay.gameId) {
            return [];
        }

        return [...gameFeatureDetails[selectedLogPlay.gameId].factions].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    });

    protected $expansionFactions: Signal<Record<string, string[]>> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlay = this.$selectedLogPlay();

        if (!gameFeatureDetails || !selectedLogPlay || !selectedLogPlay.expansionIds) {
            return {};
        }

        return selectedLogPlay.expansionIds.reduce<Record<string, string[]>>(
            (acc, id) => {
                acc[id] = gameFeatureDetails[id]?.factions.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())) || [];
                return acc;
            },
            {}
        );
    });

    protected $backRoute: Signal<string[]> = computed(() => {
        const expansions = this.$expansionsApi();

        if (!expansions) {
            return ['/', 'log-play', 'search'];
        }

        if (expansions.length > 0) {
            return ['/', 'log-play', 'expansion'];
        }

        return ['/', 'log-play', 'search'];
    });

    constructor() {
        this._titleService.setTitle('Select Faction');
    }

    protected onItemClickHandler(name: string) {
        this._store.dispatch(new SetSelectFaction(name)).subscribe(() => {
            const resolvedStep = this._resolveNextStep(this.$scenariosForSelectedGame());
            this._navigateToStep(resolvedStep);
        });
    }

    protected handleAddNewFaction() {
        this._openAddDialog('300ms', '300ms');
    }

    protected handleEditFaction(name: string) {
        this._openEditDialog('300ms', '300ms', name);
    }

    protected handleSkip() {
        const resolvedStep = this._resolveNextStep(this.$scenariosForSelectedGame());
        this._navigateToStep(resolvedStep);
    }

    private _resolveNextStep(details: string[]): PlayFlowStep {
        if (details.length > 0) {
            return 'scenario';
        }

        return 'summary';
    }

    private _navigateToStep(step: PlayFlowStep) {
        switch (step) {
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario']);
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary']);
        }
    }

    private _openAddDialog(enterAnimationDuration: string, exitAnimationDuration: string) {
        const selectedLogPlay = this.$selectedLogPlay();

        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: selectedLogPlay?.gameName,
                gameId: selectedLogPlay?.gameId,
                inputLabel: 'Faction Name',
                inputPlaceholder: 'Enter faction name',
                applyButtonText: 'Add',
                cancelButtonText: 'Cancel'
            },
            enterAnimationDuration,
            exitAnimationDuration,
            backdropClass: 'mat-dialog-dark-backdrop'
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                if (result.gameId && result.featureName) {
                    this._store.dispatch(new AddFaction(result.gameId, result.featureName));
                }
            }
        });
    }

    private _openEditDialog(enterAnimationDuration: string, exitAnimationDuration: string, featureName: string) {
        const selectedLogPlay = this.$selectedLogPlay();

        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: selectedLogPlay?.gameName,
                gameId: selectedLogPlay?.gameId,
                inputLabel: 'Faction Name',
                value: featureName,
                inputPlaceholder: 'Enter faction name',
                applyButtonText: 'Edit',
                cancelButtonText: 'Cancel'
            },
            enterAnimationDuration,
            exitAnimationDuration,
            backdropClass: 'mat-dialog-dark-backdrop'
        });

        this.dialogRef.afterClosed().subscribe(result => {
            if (result) {
                const gameId = this.$selectedLogPlay()?.gameId;
                if (gameId && result.featureName && result.oldFeatureName) {
                    this._store.dispatch(new EditFaction(gameId, result.oldFeatureName, result.featureName));
                }
            }
        });
    }
}
