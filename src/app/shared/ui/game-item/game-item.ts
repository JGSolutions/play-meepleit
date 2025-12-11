import { Component, input, output } from '@angular/core';
import { GameImage } from '../game-image/game-image';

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

    itemClickHandler = output<string>();

    protected itemClick(id: string) {
        this.itemClickHandler.emit(id);
    }
}
