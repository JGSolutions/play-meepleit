import { Component, computed, inject, input, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { SearchInput } from '../search-input/search-input';
import { IOptionsListContent } from './options-list-content.types';
import { Store } from '@ngxs/store';
import { ResetSearchResults, SearchGame } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';
import { AddVariantDialog } from './add-variant/add-variant-dialog';
import { MatDialog } from '@angular/material/dialog';
import { EVariantSource } from '../../data-access/variants/variant.types';

@Component({
    selector: 'app-options-list-content',
    templateUrl: 'options-list-content.html',
    styleUrl: 'options-list-content.scss',
    imports: [MatListModule, SearchInput],
})
export class OptionsListContent {
    public list = input<IOptionsListContent[]>();
    readonly itemClick = output<IOptionsListContent>();
    private readonly _dialog = inject(MatDialog);
    private readonly _store = inject(Store);

    protected $searchedGameResults = this._store.selectSignal(SessionPlayState.selectors.searchedGameResults);

    /** When user has searched (store has search results), show those; otherwise show the static list. */
    protected $displayList = computed<IOptionsListContent[]>(() => {
        const searchResults = this.$searchedGameResults();
        if (searchResults !== undefined) return searchResults ?? [];
        return this.list() ?? [];
    });

    /** True when the list is showing search results (so we can show "Search Results" heading). */
    protected $isShowingSearchResults = computed(() => this.$searchedGameResults() !== undefined);

    onSelectionChange(event: { options: { value: unknown }[] }): void {
        if (event.options.length > 0) {
            const selectedId = event.options[0].value as string;
            const item = this.$displayList().find((i) => i.id === selectedId);
            if (item) {
                this.itemClick.emit(item);
            }
        }
    }

    protected onSearchClear(): void {
        this._store.dispatch(new ResetSearchResults());
    }

    protected searchHander(query: string): void {
        this._store.dispatch(new SearchGame(query, 'boardgameexpansion'));
    }

    protected onAdd(): void {
        this._dialog.open(AddVariantDialog, {
            data: { type: EVariantSource.BASE }
        });
    }
}
