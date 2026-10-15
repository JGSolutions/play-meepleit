import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { GameFeatureItem } from '../game-feature-item/game-feature-item';
import { IVariant } from '../../data-access/variants/variant.types';
import { IVariantItem } from '../game-feature-item/variant-item.types';

@Component({
    selector: 'app-game-feature-list',
    templateUrl: './game-feature-list.html',
    styleUrls: ['./game-feature-list.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [MatIconModule, GameFeatureItem]
})
export class GameFeatureList {
    items = input.required<IVariant[]>();
    selectedItem = input<string | null | undefined>();
    emptyMessage = input<string>('No items available.');
    emptyIcon = input<string>();

    itemSelect = output<string>();
    edit = output<IVariantItem>();

    onItemClick(name: string) {
        this.itemSelect.emit(name);
    }

    onEdit(evt: IVariantItem) {
        this.edit.emit(evt);
    }
}
