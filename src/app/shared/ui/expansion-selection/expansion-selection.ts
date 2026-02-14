import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Skeleton } from '../skeleton/skeleton';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-expansion-selection',
    templateUrl: './expansion-selection.html',
    styleUrls: ['./expansion-selection.scss'],
    imports: [
        MatIconModule,
        Skeleton,
        RouterModule,
        MatButtonModule
    ]
})
export class ExpansionSelection {
    public label = input<string>();
    public icon = input<string>();
    public routerParams = input<string[]>();
    public isLoading = input<boolean>(false);

    itemClickHandler = output<string>();

    protected itemClick() {
        // this.itemClickHandler.emit(this.id() as string);
    }
}
