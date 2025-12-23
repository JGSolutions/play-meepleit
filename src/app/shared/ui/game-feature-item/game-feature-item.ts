import { Component, input, output } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';

@Component({
    selector: 'app-game-feature-item',
    templateUrl: './game-feature-item.html',
    styleUrls: ['./game-feature-item.scss'],
    imports: [
        MatRippleModule
    ]
})
export class GameFeatureItem {
    public name = input<string>();

    itemClickHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.name() as string);
    }
}
