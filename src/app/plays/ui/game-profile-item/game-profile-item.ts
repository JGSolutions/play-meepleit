import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { IOutcome } from '../../../shared/data-access/sessions/sessions.types';
import { IScoringType } from '../../../shared/types/board-game.types';
import { IGameProfileItem } from './game-profile-item.types';

@Component({
    selector: 'app-game-profile-item',
    imports: [DatePipe],
    templateUrl: './game-profile-item.html',
    styleUrl: './game-profile-item.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class GameProfileItem {
    play = input.required<IGameProfileItem>();

    readonly IOutcome = IOutcome;
    readonly IScoringType = IScoringType;

    isWin = computed(() => this.play().outcome === IOutcome.WIN);
    isLoss = computed(() => this.play().outcome === IOutcome.LOSE);

    isBaseGame = computed(() => !this.play().expansions?.length);

    hasExpansions = computed(() => (this.play().expansions?.length ?? 0) > 0);

    outComeLabel = computed(() => {
        const outcome = this.play().outcome;
        if (outcome === IOutcome.WIN) return 'WIN';
        if (outcome === IOutcome.LOSE) return 'LOSS';
        return '—';
    });

    outComeClass = computed(() => {
        if (this.isWin()) return 'win';
        if (this.isLoss()) return 'loss';
        return 'neutral';
    });

    displayScore = computed(() => {
        const score = this.play().score;
        if (score === null || score === undefined) return null;
        return score;
    });

    scoreLabel = computed(() => {
        const type = this.play().scoringType;
        if (type === IScoringType.POINTS  ) return 'Score';
        if (type === IScoringType.NO_POINTS) return 'Score ↓';
        return 'Score';
    });
}
