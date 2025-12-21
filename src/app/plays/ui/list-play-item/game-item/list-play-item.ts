import { Component, input, output } from '@angular/core';
import { GameImage } from '../../../../shared/ui/game-image/game-image';

@Component({
    selector: 'app-list-play-item',
    templateUrl: './list-play-item.html',
    styleUrls: ['./list-play-item.scss'],
    imports: [
        GameImage
    ]
})
export class ListPlayItem {
    public id = input<string>();
    public name = input<string>();
    public image = input<string>();

    itemClickHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.id() as string);
    }
}
