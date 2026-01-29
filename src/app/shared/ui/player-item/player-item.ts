import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { MonogramComponent } from '../monogram/monogram';

@Component({
    selector: 'app-player-item',
    templateUrl: './player-item.html',
    styleUrls: ['./player-item.scss'],
    imports: [MonogramComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayerItem {
    public name = input<string>('');
}
