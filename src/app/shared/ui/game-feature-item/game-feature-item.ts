import { NgClass } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-game-feature-item',
    templateUrl: './game-feature-item.html',
    styleUrls: ['./game-feature-item.scss'],
    imports: [
        MatRippleModule,
        NgClass,
        MatButtonModule,
        MatIconModule
    ]
})
export class GameFeatureItem {
    public name = input<string>();
    public selected = input<boolean>();

    itemClickHandler = output<string>();
    editHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.name() as string);
    }
}
