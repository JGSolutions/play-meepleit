import { Component, input } from '@angular/core';
import { MonogramComponent } from '../monogram/monogram';

@Component({
    selector: 'app-player-item',
    templateUrl: './player-item.html',
    styleUrls: ['./player-item.scss'],
    imports: [MonogramComponent]
})
export class PlayerItem {
    public name = input<string>('');
    public personalBest = input<number | null>(null);
    public score = input<number | null>(null);
}
