import { DatePipe } from '@angular/common';
import {
    Component,
    input
}

from '@angular/core';
import { Timestamp } from '@angular/fire/firestore';

@Component( {
        selector: 'app-section-hero',
        templateUrl: './section-hero.html',
        styleUrl: './section-hero.scss',
        imports: [DatePipe]
    }

) export class SectionHero {
    gameImage = input<string>();
    gameName = input<string>();
    firstPlayed = input<Timestamp>();
}
