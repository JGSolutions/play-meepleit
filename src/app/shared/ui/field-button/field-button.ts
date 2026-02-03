import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Skeleton } from '../skeleton/skeleton';

@Component({
    selector: 'app-field-button',
    templateUrl: './field-button.html',
    styleUrls: ['./field-button.scss'],
    imports: [
        MatIconModule,
        Skeleton
    ]
})
export class FieldButton {
    public label = input<string>();
    public mainLabel = input<string>();
    public secondaryLabel = input<string>();
    public icon = input<string>();
    public isLoading = input<boolean>(false);

    itemClickHandler = output<void>();

    protected itemClick() {
        this.itemClickHandler.emit();
    }
}
