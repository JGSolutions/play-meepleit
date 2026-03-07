import { Component, input, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { SearchInput } from '../search-input/search-input';
import { IOptionsListContent } from './options-list-content.types';

@Component({
    selector: 'app-options-list-content',
    templateUrl: 'options-list-content.html',
    imports: [MatListModule, SearchInput],
})
export class OptionsListContent {
    public list = input<IOptionsListContent[]>();
    readonly itemClick = output<void>();

    onSelectionChange(event: { options: { value: unknown }[] }): void {
        if (event.options.length > 0) {
            this.itemClick.emit();
        }
    }

    protected onSearchClear(): void {
        // this.searchClear.emit();
    }

    protected searchHander(event: string): void {
        console.log(event);
    }
}
