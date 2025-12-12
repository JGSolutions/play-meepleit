import { Component, input, output } from '@angular/core';
import { GameImage } from '../game-image/game-image';
import { IGameItemData } from './game-item.types';

@Component({
    selector: 'app-game-item',
    templateUrl: './game-item.html',
    styleUrls: ['./game-item.scss'],
    imports: [
        GameImage
    ]
})
export class GameItem {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    public data = input<any>();

    itemClickHandler = output<IGameItemData>();

    protected itemClick(id: string, name: string) {
        this.itemClickHandler.emit({
            id,
            name
        });
    }
}
