import {
    Component,
    input
}

from '@angular/core';

@Component( {
        selector: 'app-section-hero',
        templateUrl: './section-hero.html',
        styleUrl: './section-hero.scss',
    }

) export class SectionHero {
    gameImage = input<string>();
    gameName = input<string>();
}
