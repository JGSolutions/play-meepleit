import { Component, input } from '@angular/core';
import { IBaseAndExpansionStats } from '../../data-access/game-profile/game-profile.types';

@Component({
    selector: 'app-base-game-comparison',
    templateUrl: './base-game-comparison.html',
    styleUrls: ['./base-game-comparison.scss'],
})
export class BaseGameComparison {
    public stats = input<IBaseAndExpansionStats>();

}
