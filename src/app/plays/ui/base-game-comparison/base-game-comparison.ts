import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { IBaseAndExpansionStats } from '../../data-access/game-profile/game-profile.types';

@Component({
    selector: 'app-base-game-comparison',
    templateUrl: './base-game-comparison.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrls: ['./base-game-comparison.scss'],
})
export class BaseGameComparison {
    public stats = input<IBaseAndExpansionStats>();

}
