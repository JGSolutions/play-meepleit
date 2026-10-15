import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Skeleton } from '../skeleton/skeleton';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-expansion-selection',
    templateUrl: './expansion-selection.html',
    styleUrls: ['./expansion-selection.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatIconModule,
        Skeleton,
        MatButtonModule
    ]
})
export class ExpansionSelection {
    public label = input<string | number | null>();
    public secondaryLabel = input<string>();
    public icon = input<string>();
    public clickable = input<boolean>(false);
    public isLoading = input<boolean>(false);
    public noLabelText = input<string>('');

    itemClickHandler = output<void>();

    protected itemClick() {
        this.itemClickHandler.emit();
    }
}
