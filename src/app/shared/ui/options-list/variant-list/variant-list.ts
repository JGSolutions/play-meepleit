import { Component, input, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { IVariantList } from './variant-list.types';

@Component({
    selector: 'app-variant-list',
    templateUrl: 'variant-list.html',
    styleUrl: 'variant-list.scss',
    imports: [MatListModule],
})
export class VariantList {
    public list = input<IVariantList[]>([]);
    readonly itemClick = output<IVariantList>();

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
