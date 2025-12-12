import { Component, inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { LogPlayState } from '../../data-access/log-play/log-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';
import { FetchExpansionsForGame, SearchGame } from '../../data-access/log-play/log-play.actions';
import { IGameItemData } from '../../../shared/ui/game-item/game-item.types';
// import { AI, getGenerativeModel } from '@angular/fire/ai';

@Component({
    selector: 'app-play-search',
    templateUrl: './play-search.page.html',
    styleUrls: ['./play-search.page.scss'],
    imports: [MatButtonModule, MatInputModule, ReactiveFormsModule, MatToolbarModule, MatIcon, GameItem],
})
export class PlaySearchPage {
    // private _ai = inject(AI);
    private _titleService = inject(Title);
    private _store = inject(Store);
    private _router = inject(Router);

    protected searchControl = new FormControl<string>('', { nonNullable: true });
    protected searchedGameResults = this._store.selectSignal(LogPlayState.searchedGameResults);

    constructor() {
        this._titleService.setTitle('Log Play');
    }

    onItemClickHandler(evt: IGameItemData) {
        // this._router.navigate(['/', 'log-play', 'expansion']);
        this._store.dispatch(new FetchExpansionsForGame(evt.id));

        /**
         * 1. fetch expansions for game
         * 2. check if fractions and senarios exist for game.
         * 3. if yes, make a firestore request, if no make a request for AI to get details and populate firestore
         * 4. Once data is populated, navigate to proper page. Starting with expansion page.
         * then navigate to faction page then scenario page.
         */
    }

    // async run(game: string) {
    //     const model = getGenerativeModel(this._ai, {
    //         model: "gemini-3-pro-preview",
    //         // eslint-disable-next-line @typescript-eslint/no-explicit-any
    //         tools: [{ googleSearch: {} } as any]
    //     });

    //     const promptFaction = `
    //     You are an assistant that extracts structured data about board games.

    //     Task: Given the name of a board game, return its factions and scenarios only for base game.

    //     Definitions:
    //     - "Factions": Any distinct playable groups, corporations, civilizations, investigators, spirits, houses, clans, or asymmetric roles available to players.

    //     Game: ${game}

    //     Rules:
    //     - If the game has no asymmetric player roles, return an empty array for factions.
    //     - If the game has no scenarios, return an empty array for scenarios.
    //     - Always use the most common or official names.

    //     Output must be valid JSON only.

    //     JSON format:
    //     {
    //         "factions": [],
    //         "scenarios": [],
    //     }
    // `;

    //     // const promptFactionNoExpansions = `
    //     //   You are an assistant that extracts structured data about board games.

    //     //   Task: Given the name of a board game, return its factions and scenarios (if any).
    //     //   Output must be valid JSON only.

    //     //   Game: "Imperium Legends"

    //     //   Rules:
    //     //   - If the game has no factions, return an empty array for factions.
    //     //   - If the game has no scenarios, return an empty array for scenarios.
    //     //   - Always use the most common or official names.

    //     //   JSON format:
    //     //   {
    //     //     "factions": [],
    //     //     "scenarios": []
    //     //   }
    //     // `;

    //     const result = await model.generateContent(promptFaction);
    //     const response = result.response;
    //     const text = response.text();

    //     console.log(text);
    // }

    protected goBack() {
        this._router.navigate(['/', 'plays']);
    }

    protected searchHander(): void {
        this._store.dispatch(new SearchGame(this.searchControl.value ?? ''));
    }
}
