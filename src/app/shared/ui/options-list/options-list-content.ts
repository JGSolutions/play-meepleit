import { Component, input, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { IOptionsListContent } from './options-list-content.types';

@Component({
    selector: 'app-options-list-content',
    templateUrl: 'options-list-content.html',
    styleUrl: 'options-list-content.scss',
    imports: [MatListModule],
})
export class OptionsListContent {
    public list = input<IOptionsListContent[]>([]);
    readonly itemClick = output<IOptionsListContent>();

    onSelectionChange(event: { options: { value: unknown }[] }): void {
        if (event.options.length > 0) {
            const selectedId = event.options[0].value as string;
            const item = this.list().find((i) => i.id === selectedId);
            if (item) {
                this.itemClick.emit(item);
            }
        }
    }
}
