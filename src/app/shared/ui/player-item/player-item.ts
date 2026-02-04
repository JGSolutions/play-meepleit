import { Component, computed, effect, input, output } from '@angular/core';
import { MonogramComponent } from '../monogram/monogram';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { IOutcome } from '../../types/plays.types';

@Component({
    selector: 'app-player-item',
    templateUrl: './player-item.html',
    styleUrls: ['./player-item.scss'],
    imports: [MonogramComponent, ReactiveFormsModule, MatIconModule]
})
export class PlayerItem {
    public name = input<string>('');
    public personalBest = input<number | null>(null);
    public score = input<number | null>(null);
    public hideInput = input<boolean>(false);
    public outcome = input<IOutcome>();

    public scoreControl = new FormControl<number | null>(null, [
        Validators.min(0),
        Validators.max(999)
    ]);

    public outcomes = IOutcome;
    public scoreChange = output<number>();
    public outcomeChange = output<IOutcome>();

    public $firstCharacter = computed(() => {
        return this.name().charAt(0).toUpperCase();
    });

    constructor() {
        effect(() => {
            this.scoreControl.setValue(this.score(), { emitEvent: false });
        });

        this.scoreControl.valueChanges.subscribe((value) => {
            this.scoreChange.emit(value as number);
        });
    }

    protected handleOutcomeClick() {
        const newOutcome = this.outcome() === IOutcome.WIN ? IOutcome.LOSE : IOutcome.WIN;
        this.outcomeChange.emit(newOutcome);
    }
}
