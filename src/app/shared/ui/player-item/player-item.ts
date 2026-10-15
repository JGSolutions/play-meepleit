import { Component, computed, effect, input, output, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { IOutcome } from '../../types/plays.types';
import { IPlayerOutcome, IPlayerScore } from './player-item.typings';
import { MatIconButton } from '@angular/material/button';
import { OverlayTriggerDirective } from '../overlay-trigger/overlay-trigger.directive';

@Component({
    selector: 'app-player-item',
    templateUrl: './player-item.html',
    styleUrls: ['./player-item.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, MatIconModule, MatIconButton, OverlayTriggerDirective]
})
export class PlayerItem {
    public name = input<string>('');
    public uid = input<string>('');
    public score = input<number | null>(null);
    public hideInput = input<boolean>(false);
    public faction = input<string>();
    public outcome = input<IOutcome>();
    public removable = input(false);
    public menuRole = input(true);
    public isPersonalBest = input(false);
    public personalBestScore = input<number | null>(null);

    public scoreControl = new FormControl<number | null>(null, [
        Validators.min(0),
        Validators.max(999)
    ]);

    public outcomes = IOutcome;
    public scoreChange = output<IPlayerScore>();
    public outcomeChange = output<IPlayerOutcome>();
    public roleChange = output<string>();
    public remove = output<void>();

    public $firstCharacter = computed(() => {
        return this.name().charAt(0).toUpperCase();
    });

    protected $showRowMenu = computed(() => this.removable() || this.menuRole());

    constructor() {
        effect(() => {
            this.scoreControl.setValue(this.score(), { emitEvent: false });
        });
    }

    protected onScoreClick(event: MouseEvent) {
        event.stopPropagation();
        this.scoreControl.setValue(null, { emitEvent: false });
    }

    protected onScoreBlur() {
        if (this.scoreControl.value === null) {
            this.scoreControl.setValue(this.score() ?? 0, { emitEvent: false });
            return;
        }

        let n = Number(this.scoreControl.value);
        if (!Number.isFinite(n)) n = 0;
        n = Math.max(0, Math.min(999, n));

        if (n !== (this.score() ?? 0)) {
            this.scoreChange.emit({ uid: this.uid(), score: n });
        }

        if (this.scoreControl.value !== n) {
            this.scoreControl.setValue(n, { emitEvent: false });
        }
    }

    protected handleOutcomeClick() {
        const newOutcome = this.outcome() === IOutcome.WIN ? IOutcome.LOSE : IOutcome.WIN;
        this.outcomeChange.emit({ uid: this.uid(), outcome: newOutcome });
    }

    protected changeRoleHandler() {
        this.roleChange.emit(this.uid() ?? '');
    }

    protected onRoleFromMenu(overlay: OverlayTriggerDirective) {
        overlay.close();
        this.changeRoleHandler();
    }

    protected onDeleteFromMenu(overlay: OverlayTriggerDirective) {
        overlay.close();
        this.remove.emit();
    }
}
