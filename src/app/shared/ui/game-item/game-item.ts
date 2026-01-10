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
    public id = input<string>();
    public name = input<string>();
    public image = input<string>();
    public secondaryLabel = input<unknown>();

    itemClickHandler = output<IGameItemData>();

    protected itemClick() {
        this.itemClickHandler.emit({
            id: this.id() as string,
            name: this.name() as string,
            image: this.image() as string
        });
    }
}
