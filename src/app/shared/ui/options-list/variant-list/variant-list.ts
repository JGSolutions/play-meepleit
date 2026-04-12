import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { IVariantList } from './variant-list.types';

@Component({
    selector: 'app-variant-list',
    templateUrl: 'variant-list.html',
    styleUrl: 'variant-list.scss',
    imports: [MatListModule, MatIconModule],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VariantList {
    public list = input<IVariantList[]>([]);
    readonly itemClick = output<IVariantList>();

    onSelectionChange(item: IVariantList): void {
        this.itemClick.emit(item);
    }
}
