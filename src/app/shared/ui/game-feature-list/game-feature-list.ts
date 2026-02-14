import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { GameFeatureItem } from '../game-feature-item/game-feature-item';

@Component({
    selector: 'app-game-feature-list',
    templateUrl: './game-feature-list.html',
    styleUrls: ['./game-feature-list.scss'],
    imports: [MatIconModule, GameFeatureItem]
})
export class GameFeatureList {
    items = input.required<string[]>();
    selectedItem = input<string | null | undefined>();
    emptyMessage = input<string>('No items available.');

    itemSelect = output<string>();
    edit = output<string>();

    onItemClick(name: string) {
        this.itemSelect.emit(name);
    }

    onEdit(name: string) {
        this.edit.emit(name);
    }
}
