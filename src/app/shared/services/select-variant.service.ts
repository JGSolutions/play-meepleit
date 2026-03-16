import { inject, Injectable, Signal } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { MatDialog } from '@angular/material/dialog';
import { MobileService } from './mobile.service';
import { OptionsListSheet } from '../ui/options-list/options-list-sheet';
import { OptionsListDialog } from '../ui/options-list/options-list-dialog';
import { EVariantSource, EVariantType } from '../data-access/variants/variant.types';
import { IOptionsListContent } from '../ui/options-list/options-list-content.types';

@Injectable()
export class SelectVariantService {
    private readonly _store = inject(Store);
    private readonly _bottomSheet = inject(MatBottomSheet);
    private readonly _dialog = inject(MatDialog);
    private readonly _mobileService = inject(MobileService);

    openVariantSelector(
        options: Signal<IOptionsListContent[]>,
        onNavigateToVariants: () => void,
        actionToDispatch: (selectedId: string) => object | object[],
        variantType: { type: EVariantType; source: EVariantSource },
        gameId: string
    ) {
        const handleSelected = (variant: IOptionsListContent | undefined) => {
            if (!variant) return;

            if (variant.action === 'ADD_VARIANT') {
                onNavigateToVariants();
            }

            if (variant.id) {
                const result = actionToDispatch(variant.id);
                this._store.dispatch(Array.isArray(result) ? result : [result]);
            }
        };

        if (this._mobileService.isMobile()) {
            this._bottomSheet
                .open(OptionsListSheet, {
                    height: '650px',
                    data: {
                        gameId,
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
                        gameId,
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
