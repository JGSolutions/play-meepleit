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
                --avatar-size: 40px;
                --avatar-radius: 0;
            }
            :host(.avatar-small) {
                --avatar-size: 32px;
            }
            :host(.avatar-large) {
                --avatar-size: 48px;
            }
            :host(.avatar-circle) {
                --avatar-radius: 50%;
            }
            :host(.avatar-rounded) {
                --avatar-radius: 4px;
            }
            .avatar-fallback,
            .avatar-img,
            [matListItemAvatar].avatar-fallback,
            [matListItemAvatar].avatar-img {
                width: var(--avatar-size) !important;
                height: var(--avatar-size) !important;
                border-radius: var(--avatar-radius) !important;
            }
            .avatar-fallback {
                background: var(--mat-sys-primary-container, #e8def8);
                color: var(--mat-sys-on-primary-container, #21005d);
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 500;
                font-size: calc(var(--avatar-size) * 0.4);
            }
        `,
    ],
    host: {
        '[class.avatar-small]': 'avatarSize() === "small"',
        '[class.avatar-large]': 'avatarSize() === "large"',
        '[class.avatar-circle]': 'avatarShape() === "circle"',
        '[class.avatar-rounded]': 'avatarShape() === "rounded"',
    },
})
export class OptionsListContent {
    public list = input<IOptionsListContent[]>();
    /** Avatar size: small (32px), medium (40px), large (48px). */
    public avatarSize = input<'small' | 'medium' | 'large'>('medium');
    /** Avatar shape: circle, rounded (4px), or square. */
    public avatarShape = input<'circle' | 'rounded' | 'square'>('square');
    readonly itemClick = output<IOptionsListContent>();

    private readonly _store = inject(Store);

    protected $searchedGameResults = this._store.selectSignal(SessionPlayState.selectors.searchedGameResults);

    /** When list input is provided (e.g. sheet/dialog), use it; otherwise use search results. */
    protected $displayList = computed<IOptionsListContent[]>(() => {
        const list = this.list();
        if (list?.length) return list;
        return this.$searchedGameResults() ?? [];
    });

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
