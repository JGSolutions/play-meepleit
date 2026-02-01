import { Component, computed, effect, input, output } from '@angular/core';
import { MonogramComponent } from '../monogram/monogram';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
    selector: 'app-player-item',
    templateUrl: './player-item.html',
    styleUrls: ['./player-item.scss'],
    imports: [MonogramComponent, ReactiveFormsModule]
})
export class PlayerItem {
    public name = input<string>('');
    public personalBest = input<number | null>(null);
    public score = input<number | null>(null);
    public disableInput = input<boolean>(false);

    public scoreControl = new FormControl<number | null>(null, [
        Validators.min(0),
        Validators.max(999)
    ]);

    public scoreChange = output<number>();

    public $firstCharacter = computed(() => {
        return this.name().charAt(0).toUpperCase();
    });

    constructor() {
        effect(() => {
            this.scoreControl.setValue(this.score(), { emitEvent: false });

            if (this.disableInput()) {
                this.scoreControl.disable();
            } else {
                this.scoreControl.enable();
            }

        });

        this.scoreControl.valueChanges.subscribe((value) => {
            this.scoreChange.emit(value as number);
        });
    }
}
