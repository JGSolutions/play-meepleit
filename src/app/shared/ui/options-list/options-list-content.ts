import { Component, computed, inject, input, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { SearchInput } from '../search-input/search-input';
import { IOptionsListContent } from './options-list-content.types';
import { Store } from '@ngxs/store';
import { ResetSearchResults, SearchGame } from '../../../log-play/data-access/session-play/session-play.actions';
import { SessionPlayState } from '../../../log-play/data-access/session-play/session-play.state';

@Component({
    selector: 'app-options-list-content',
    templateUrl: 'options-list-content.html',
    imports: [MatListModule, SearchInput],
    styles: [
        `
            :host {
                display: flex;
                flex-direction: column;
                gap: 24px;
                min-height: 0;
                overflow: hidden;
            }
            .list-scroll {
                flex: 1 1 0;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                -webkit-overflow-scrolling: touch;
            }
            
            .list-scroll .mat-mdc-list {
                overflow: visible;
            }

            .list-scroll .mat-mdc-list-option {
                margin-bottom: 12px;
            }

            .list-scroll .mat-mdc-list-option:last-child {
                margin-bottom: 0;
            }

            .list-scroll .mdc-list-item--with-leading-avatar .mdc-list-item__start {
                margin-left: 0;
                margin-inline-start: 0;
            }

            .avatar-fallback,
            .avatar-img,
            [matListItemAvatar].avatar-fallback,
            [matListItemAvatar].avatar-img {
                width: 40px !important;
                height: 40px !important;
                border-radius: 0 !important;
            }
            .avatar-fallback {
                background: var(--mat-sys-primary-container, #e8def8);
                color: var(--mat-sys-on-primary-container, #21005d);
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 500;
                font-size: 16px;
            }
            .list-item-title {
                white-space: normal;
                word-wrap: break-word;
                overflow-wrap: break-word;
                min-width: 0; /* allow flex item to shrink so text can wrap */
            }
        `,
    ],
})
export class OptionsListContent {
    public list = input<IOptionsListContent[]>();
    readonly itemClick = output<IOptionsListContent>();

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
}
