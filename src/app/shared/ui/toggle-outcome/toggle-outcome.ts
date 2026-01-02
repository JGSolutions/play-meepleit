import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-toggle-outcome',
    templateUrl: './toggle-outcome.html',
    styleUrls: ['./toggle-outcome.scss'],
    imports: [MatButtonModule, MatIconModule],

})
export class ToggleOutcome {
    public value = input<boolean>();

    public itemClickHandler = output<boolean>();

    protected itemClick() {
        this.itemClickHandler.emit(true);
    }
}
