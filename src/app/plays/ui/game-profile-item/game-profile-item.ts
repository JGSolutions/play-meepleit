import { Component, input, output } from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';
// import { DatePipe } from '@angular/common';

@Component({
    selector: 'app-game-profile-item',
    templateUrl: './game-profile-item.html',
    styleUrls: ['./game-profile-item.scss'],
    // imports: [
    //     DatePipe
    // ]
})
export class GameProfileItem {
    public id = input<string>();
    public name = input<string>();
    public playedDate = input<Timestamp>();

    itemClickHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.id() as string);
    }
}
