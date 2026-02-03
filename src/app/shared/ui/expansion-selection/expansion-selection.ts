import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-expansion-selection',
    templateUrl: './expansion-selection.html',
    styleUrls: ['./expansion-selection.scss'],
    imports: [
        MatIconModule
    ]
})
export class ExpansionSelection {
    public label = input<string>();
    public icon = input<string>();
    public isLoading = input<boolean>(false);

    itemClickHandler = output<string>();

    protected itemClick() {
        // this.itemClickHandler.emit(this.id() as string);
    }
}
