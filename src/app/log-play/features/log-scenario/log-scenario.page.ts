import { Component, computed, inject, Signal } from '@angular/core';
import { injectNavigationState } from '../../../shared/utils/navigation.utils';
import { NotesPageConfig } from '../log-notes/notes.types';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Store } from '@ngxs/store';
import { SessionPlayState } from '../../data-access/session-play/session-play.state';
import { GameFeatureList } from '../../../shared/ui/game-feature-list/game-feature-list';
import { MatIconModule } from '@angular/material/icon';
import { SetSelectedScenario } from '../../data-access/session-play/session-play.actions';
import { Router, RouterModule } from '@angular/router';
import { ManageGameFeaturesDialog } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { IManageGameFeaturesDialogResult } from '../../../shared/ui/manage-game-features-dialog/manage-game-features-dialog.types';
import { VariantState } from '../../../shared/data-access/variants/variant.state';
import { AddFaction, EditFaction } from '../../../shared/data-access/variants/variant.actions';

@Component({
    selector: 'app-log-scenario',
    templateUrl: './log-scenario.page.html',
    styleUrls: ['./log-scenario.page.scss'],
    imports: [MatButtonModule, MatToolbarModule, MatIconModule, GameFeatureList, RouterModule],
})
export class LogScenarioPage {
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);
    private _dialog = inject(MatDialog);
    private _navigationState: NotesPageConfig | null = null;
    private _returnUrl: string;

    protected $selectedLogPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $gameFeatureDetails = this._store.selectSignal(VariantState.selectors.variants);
    // protected $expansionsApi = this._store.selectSignal(SessionPlayState.selectors.expansionsApi);
    protected $expansionsForGameById = this._store.selectSignal(SessionPlayState.expansionsForGameById);
    protected dialogRef!: MatDialogRef<ManageGameFeaturesDialog, IManageGameFeaturesDialogResult>;

    protected baseGameScenarios: Signal<string[]> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlay = this.$selectedLogPlay();

        if (!gameFeatureDetails || !selectedLogPlay || !selectedLogPlay.gameId) {
            return [];
        }

        return gameFeatureDetails[selectedLogPlay.gameId].scenarios.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
    });

    protected $expansionScenarios: Signal<Record<string, string[]>> = computed(() => {
        const gameFeatureDetails = this.$gameFeatureDetails();
        const selectedLogPlay = this.$selectedLogPlay();

        if (!gameFeatureDetails || !selectedLogPlay || !selectedLogPlay.expansionIds) {
            return {};
        }

        return selectedLogPlay.expansionIds.reduce<Record<string, string[]>>(
            (acc, id) => {
                acc[id] = gameFeatureDetails[id]?.scenarios.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())) || [];
                return acc;
            },
            {}
        );
    });

    constructor() {
        this._titleService.setTitle('Select Scenario');
        this._navigationState = injectNavigationState<NotesPageConfig>();
        this._returnUrl = this._navigationState?.returnUrl || '/log-play/search';
    }

    protected onItemClickHandler(name: string) {
        const state = {
            returnUrl: '/log-play/scenario',
            previousReturnUrl: this._navigationState?.returnUrl
        };
        this._store.dispatch(new SetSelectedScenario(name)).subscribe(() => {
            this._router.navigate(['/', 'log-play', 'summary'], { state });
        });
    }

    protected handleSkip() {
        const state = {
            returnUrl: '/log-play/scenario',
            previousReturnUrl: this._navigationState?.returnUrl
        };
        this._router.navigate(['/', 'log-play', 'summary'], { state });
    }

    protected onBackHandler() {
        this._router.navigate([this._returnUrl], {
            state: { returnUrl: this._navigationState?.previousReturnUrl },
            replaceUrl: true
        });
    }

    protected handleAddNewScenario(id: string, name: string): void {
        this._openAddDialog('300ms', '300ms', id, name);
    }

    protected handleEditScenario(name: string, game: string, id: string): void {
        this._openEditDialog('300ms', '300ms', name, game, id);
    }

    private _openAddDialog(
        enterAnimationDuration: string,
        exitAnimationDuration: string,
        id: string,
        name: string): void {
        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: name,
                gameId: id,
                inputLabel: 'Scenario Name',
                inputPlaceholder: 'Enter scenario name',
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
                    this._store.dispatch(new AddFaction(result.gameId, result.featureName, 'scenarios'));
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
    ): void {
        this.dialogRef = this._dialog.open(ManageGameFeaturesDialog, {
            width: '375px',
            disableClose: true,
            data: {
                title: game,
                gameId: id,
                inputLabel: 'Scenario Name',
                value: featureName,
                inputPlaceholder: 'Enter scenario name',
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
                    this._store.dispatch(new EditFaction(result.gameId, result.oldFeatureName, result.featureName, 'scenarios'));
                }
            }
        });
    }
}
