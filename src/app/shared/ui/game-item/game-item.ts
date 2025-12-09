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
    public data = input<any>();

    onItemClickHandler = output<string>();

    protected itemClick(id: string) {
        this.onItemClickHandler.emit(id);
    }
}
