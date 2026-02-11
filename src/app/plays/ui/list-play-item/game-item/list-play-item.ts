import { Component, computed, input, output } from '@angular/core';
import { GameImage } from '../../../../shared/ui/game-image/game-image';
import { MonogramComponent } from '../../../../shared/ui/monogram/monogram';
import { Timestamp } from '@angular/fire/firestore';
import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-list-play-item',
    templateUrl: './list-play-item.html',
    styleUrls: ['./list-play-item.scss'],
    imports: [
        GameImage,
        MonogramComponent,
        DatePipe
    ]
})
export class ListPlayItem {
    public id = input<string>();
    public name = input<string>();
    public image = input<string>();
    public playedDate = input<Timestamp>();

    protected $firstLetter = computed(() => {
        return this.name()?.charAt(0).toUpperCase() || '';
    });

    itemClickHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.id() as string);
    }
}
