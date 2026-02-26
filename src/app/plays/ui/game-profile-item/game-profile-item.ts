import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IOutcome } from '../../../shared/types/plays.types';
import { IScoringType } from '../../../shared/types/board-game.types';
import { IGameProfileItem } from './game-profile-item.types';

@Component({
    selector: 'app-game-profile-item',
    imports: [CommonModule],
    templateUrl: './game-profile-item.html',
    styleUrl: './game-profile-item.scss'
})
export class GameProfileItem {
    play = input.required<IGameProfileItem>();

    readonly IOutcome = IOutcome;
    readonly IScoringType = IScoringType;

    isWin = computed(() => this.play().outcome === IOutcome.WIN);
    isLoss = computed(() => this.play().outcome === IOutcome.LOSE);

    isBaseGame = computed(() => !this.play().expansions?.length);

    hasExpansions = computed(() => (this.play().expansions?.length ?? 0) > 0);

    formattedDate = computed(() => {
        const date = this.play().loggedDate?.toDate();
        if (!date) return '';
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    });

    outcomeLabel = computed(() => {
        const outcome = this.play().outcome;
        if (outcome === IOutcome.WIN) return 'WIN';
        if (outcome === IOutcome.LOSE) return 'LOSS';
        return '—';
    });

    outcomeClass = computed(() => {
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
