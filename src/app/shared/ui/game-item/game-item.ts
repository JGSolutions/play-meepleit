// import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { GameImage } from '../game-image/game-image';

@Component({
    selector: 'app-game-item',
    templateUrl: './game-item.html',
    styleUrls: ['./game-item.scss'],
    imports: [
        MatIconModule,
        GameImage
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameItem {
    public data = input<any>();

    @Output() onItemClickHandler = new EventEmitter<string>();

    protected itemClick(id: string) {
        this.onItemClickHandler.emit(id);
    }
}
