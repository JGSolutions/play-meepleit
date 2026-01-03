import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { IOutcome } from '../../types/plays.types';

@Component({
    selector: 'app-toggle-outcome',
    templateUrl: './toggle-outcome.html',
    styleUrls: ['./toggle-outcome.scss'],
    imports: [MatButtonModule, MatIconModule],

})
export class ToggleOutcome {
    public value = input<IOutcome>();
    public outcomes = IOutcome;

    public handleClick = output<IOutcome>();

    protected itemClick(evt: IOutcome) {
        this.handleClick.emit(evt);
    }
}
