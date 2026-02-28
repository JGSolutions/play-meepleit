import {
    DatePipe
}

from '@angular/common';

import {
    Component,
    effect,
    input,
    signal
}

from '@angular/core';

import {
    Timestamp
}

from '@angular/fire/firestore';

@Component( {
        selector: 'app-section-hero',
        templateUrl: './section-hero.html',
        styleUrl: './section-hero.scss',
        imports: [DatePipe]
    }

) export class SectionHero {
    gameImage=input<string>();
    gameName=input<string>();
    firstPlayed=input<Timestamp>();

    $loading=signal(true);

    constructor() {
        effect(()=> {
                // Reset loading state when the image URL changes
                this.gameImage();
                this.$loading.set(true);
            }

        );
    }

    onImageLoad() {
        this.$loading.set(false);
    }
}
