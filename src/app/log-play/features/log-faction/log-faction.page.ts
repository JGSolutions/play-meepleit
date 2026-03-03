import { Component, computed, inject, Signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameFeatureList } from '../../../shared/ui/game-feature-list/game-feature-list';
import { SetSessionPlayByProperty } from '../../data-access/session-play/session-play.actions';
import { PlayFlowStep } from '../../data-access/session-play/session-play.types';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ManageGameFeaturesDialog } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog';
import { IManageGameFeaturesDialogResult } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { AddFaction, EditFaction } from '../../../shared/data-access/variants/variant.actions';
import { ExpansionState } from '../../../shared/data-access/expansion/expansion.state';
@Component({
    selector: 'app-log-faction',
    templateUrl: './log-faction.page.html',
    styleUrls: ['./log-faction.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, GameFeatureList, MatIconModule, RouterModule],
})
export class LogFactionPage {
    private _titleService = inject(Title);
    private _router = inject(Router);
    private _store = inject(Store);
    private _dialog = inject(MatDialog);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    protected $gameFeatureDetails = this._store.selectSignal(VariantState.selectors.variants);
    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $scenariosForSelectedGame = this._store.selectSignal(SessionPlayState.scenariosForSelectedGame);
    protected $expansionsForGameById = this._store.selectSignal(SessionPlayState.expansionsForGameById);
    protected $allExpansions = this._store.selectSignal(ExpansionState.selectors.expansionsByGameId);
    protected dialogRef!: MatDialogRef<ManageGameFeaturesDialog, IManageGameFeaturesDialogResult>;

    protected baseGameFactions = this._store.selectSignal(SessionPlayState.baseGameFactions);

    protected $expansionFactions = this._store.selectSignal(SessionPlayState.expansionFactions);

    protected $backRoute: Signal<string[]> = computed(() => {
        const gameId = this.$selectedLogPlay()!.gameId!;
        const expansions = this.$allExpansions()[gameId];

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
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/log-play/search';
    }

    protected onItemClickHandler(name: string) {
        this._store.dispatch(
            new SetSessionPlayByProperty(this.$selectedLogPlay()?.id || '', name, 'faction')
        ).subscribe(() => {
            const resolvedStep = this._resolveNextStep(this.$scenariosForSelectedGame());
            this._navigateToStep(resolvedStep);
        });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected handleAddNewFaction(id: string, name: string): void {
        this._openAddDialog('300ms', '300ms', id, name);
    }

    protected handleEditFaction(name: string, game: string, id: string): void {
        this._openEditDialog('300ms', '300ms', name, game, id);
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
        const state = {
            returnUrl: '/log-play/faction',
            previousReturnUrl: this._navigationState?.returnUrl
        };

        switch (step) {
            case 'scenario':
                this._router.navigate(['/', 'log-play', 'scenario'], { state });
                break;
            default:
                this._router.navigate(['/', 'log-play', 'summary'], { state });
        }
    }

    private _openAddDialog(enterAnimationDuration: string, exitAnimationDuration: string, id: string, name: string) {
        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: name,
                gameId: id,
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
                    this._store.dispatch(new AddFaction(result.gameId, result.featureName, 'factions'));
                }
            }
        });
    }

    private _openEditDialog(
        enterAnimationDuration: string,
        exitAnimationDuration: string,
        featureName: string,
        game?: string,
        id?: string
    ) {
        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: game,
                gameId: id,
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
                if (result.gameId && result.featureName && result.oldFeatureName) {
                    this._store.dispatch(new EditFaction(result.gameId, result.oldFeatureName, result.featureName, 'factions'));
                }
            }
        });
    }
}
