import { NgClass } from '@angular/common';
import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IVariantItem } from './variant-item.types';

@Component({
    selector: 'app-game-feature-item',
    templateUrl: './game-feature-item.html',
    styleUrls: ['./game-feature-item.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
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
    public variantId = input<string>();

    public itemClickHandler = output<IVariantItem>();
    public editHandler = output<IVariantItem>();

    protected itemClick() {
        this.itemClickHandler.emit({
            name: this.name() as string,
            variantId: this.variantId() as string
        });
    }
}
