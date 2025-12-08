import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
    selector: 'app-game-image',
    templateUrl: './game-image.html',
    styleUrls: ['./game-image.scss'],
    imports: [
        NgOptimizedImage
    ],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class GameImage {
    public image = input<string>();
    public width = input<number>();
    public height = input<number>();
}
