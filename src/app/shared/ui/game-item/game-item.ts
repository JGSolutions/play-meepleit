import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { GameImage } from '../game-image/game-image';

@Component({
    selector: 'app-game-item',
    templateUrl: './game-item.html',
    styleUrls: ['./game-item.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        GameImage
    ]
})
export class GameItem {
    public id = input<string>();
    public name = input<string>();
    public image = input<string>();
    public secondaryLabel = input<unknown>();

    itemClickHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.id() as string);
    }
}
