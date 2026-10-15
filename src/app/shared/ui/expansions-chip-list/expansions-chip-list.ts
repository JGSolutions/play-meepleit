import { Component, computed, inject, output, ChangeDetectionStrategy } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { VariantState } from '../../data-access/variants/variant.state';
import { RemoveVariantComponent } from '../../../log-play/data-access/session-play/session-play.actions';
import { EVariantSource, EVariantType } from '../../data-access/variants/variant.types';

@Component({
    selector: 'app-expansions-chip-list',
    templateUrl: './expansions-chip-list.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatChipsModule,
        MatIconModule
    ]
})
export class ExpansionsChipList {
    private readonly _store = inject(Store);

    protected $sessionPlay = this._store.selectSignal(SessionPlayState.selectors.selectedLogPlay);
    protected $selectedVariantComponents = this._store.selectSignal(SessionPlayState.resolvedVariantComponents);
    protected $getVariantsForGame = this._store.selectSignal(VariantState.getVariantsForGame);

    protected $expansionOptions = computed(() => {
        const getVariants = this.$getVariantsForGame();
        const sessionPlay = this.$sessionPlay();

        if (!getVariants || !sessionPlay) return [];

        const variantsForGame = getVariants(
            sessionPlay.gameId || '',
            EVariantType.MODULE,
            EVariantSource.EXPANSION
        ) ?? [];

        return variantsForGame.map(v => ({ id: v.docId ?? v.name, name: v.name }));
    });

    public add = output<void>();

    protected addExpansion() {
        this.add.emit();
    }

    protected removeSelectedExpansion(evt: string) {
        this._store.dispatch(new RemoveVariantComponent(this.$sessionPlay()?.id || '', evt));
    }
}
