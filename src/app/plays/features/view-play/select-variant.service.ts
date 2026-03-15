import { inject, Injectable, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MobileService } from '../../../shared/services/mobile.service';
import { OptionsListSheet } from '../../../shared/ui/options-list/options-list-sheet';
import { OptionsListDialog } from '../../../shared/ui/options-list/options-list-dialog';

import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { EVariantSource, EVariantType } from '../../../shared/data-access/variants/variant.types';

export interface OptionsListItem { id?: string; name?: string; action?: string }

@Injectable()
export class SelectVariantService {
    private readonly _store = inject(Store);
    private readonly _bottomSheet = inject(MatBottomSheet);
    private readonly _dialog = inject(MatDialog);
    private readonly _mobileService = inject(MobileService);
    private readonly _sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);

    openVariantSelector(
        options: Signal<OptionsListItem[]>,
        onNavigateToVariants: () => void,
        onSelectedActions: (playId: string, selectedId: string) => object | object[],
        variantType: { type: EVariantType; source: EVariantSource }
    ) {
        const sessionPlay = this._sessionPlay();

        const handleSelected = (variant: OptionsListItem | undefined) => {
            if (!variant) return;

            if (variant.action === 'ADD_VARIANT') {
                onNavigateToVariants();
            }

            if (variant.id) {
                const result = onSelectedActions(sessionPlay?.id as string, variant.id);
                this._store.dispatch(Array.isArray(result) ? result : [result]);
            }
        };

        if (this._mobileService.isMobile()) {
            this._bottomSheet
                .open(OptionsListSheet, {
                    height: '650px',
                    data: {
                        gameId: sessionPlay?.gameId,
                        list: options,
                        variantType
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
                        variantType,
                        title: 'Select a faction'
                    },
                })
                .afterClosed()
                .subscribe(handleSelected);
        }
    }
}
