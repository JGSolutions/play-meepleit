import { inject, Injectable, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MobileService } from '../../../shared/services/mobile.service';
import { OptionsListSheet } from '../../../shared/ui/options-list/options-list-sheet';
import { OptionsListDialog } from '../../../shared/ui/options-list/options-list-dialog';
import { SetVariantComponents } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';

export interface OptionsListItem { id?: string; name?: string; action?: string }

@Injectable()
export class SelectVariantService {
    private readonly _store = inject(Store);
    private readonly _bottomSheet = inject(MatBottomSheet);
    private readonly _dialog = inject(MatDialog);
    private readonly _mobileService = inject(MobileService);
    private readonly _sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);

    // navigateToVariants(returnUrl?: string, previousReturnUrl?: string) {
    //     const sessionPlay = this._sessionPlay();
    //     this._router.navigate(['/', 'variants', sessionPlay?.id, sessionPlay?.gameId], {
    //         state: {
    //             initialValue: sessionPlay?.variantComponents,
    //             returnUrl: returnUrl ?? `/view-play/${sessionPlay?.id}/${sessionPlay?.gameId}`,
    //             previousReturnUrl,
    //         },
    //         replaceUrl: true
    //     });
    // }

    openVariantSelector(
        options: Signal<OptionsListItem[]>,
        onNavigateToVariants: () => void,
        onSelected?: () => void
    ) {
        const sessionPlay = this._sessionPlay();

        const handleSelected = (selected: OptionsListItem | undefined) => {
            if (!selected) return;

            if (selected.action === 'ADD_VARIANT') {
                onNavigateToVariants();
            }

            if (selected.id) {
                const playId = this._sessionPlay()?.id;
                this._store.dispatch(new SetVariantComponents(playId as string, selected.id));
            }
        };

        if (this._mobileService.isMobile()) {
            this._bottomSheet
                .open(OptionsListSheet, {
                    height: '650px',
                    data: {
                        gameId: sessionPlay?.gameId,
                        list: options
                    },
                })
                .afterDismissed()
                .subscribe(handleSelected);
        } else {
            this._dialog
                .open(OptionsListDialog, {
                    width: '550px',
                    height: '650px',
                    maxWidth: '95vw',
                    panelClass: 'options-list-dialog-panel',
                    data: {
                        gameId: sessionPlay?.gameId,
                        list: options,
                        title: 'Select a faction'
                    },
                })
                .afterClosed()
                .subscribe(handleSelected);
        }
    }
}
