import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Store } from '@ngxs/store';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Title } from '@angular/platform-browser';
import { UsersActions } from '../../../shared/data-access/user/user.actions';
import { Router } from '@angular/router';
// import { AI, getGenerativeModel } from '@angular/fire/ai';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { AddPlayActions } from '../../data-access/add-play/add-play.actions';
import { AddPlayState } from '../../data-access/add-play/add-play.state';
import { GameItem } from '../../../shared/ui/game-item/game-item';

@Component({
    selector: 'app-play-search',
    templateUrl: './play-search.page.html',
    styleUrls: ['./play-search.page.scss'],
    imports: [MatButtonModule, MatInputModule, ReactiveFormsModule, MatToolbarModule, MatIcon, GameItem],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlaySearchPage implements OnInit {
    // private _vertexAI = inject(AI);
    private titleService = inject(Title);
    private _store = inject(Store);

    protected searchControl = new FormControl<string>('', { nonNullable: true });
    protected searchedGameResults = this._store.selectSignal(AddPlayState.searchedGameResults);

    constructor(private _router: Router) {}

    ngOnInit() {
        this.titleService.setTitle('Add Play Log | Search Game');

        // this.run();
    }

    onItemClickHandler(id: string) {
        console.log(id);
        // this._router.navigate(['/', 'plays', 'add', id]);
    }
    // async run() {
    //     const model = getGenerativeModel(this.vertexAI,
    //       {
    //         model: "gemini-2.5-pro",
    //         tools: [{ googleSearch: {} } as any]
    //       });

    //     const promptFaction = `
    //       You are an assistant that extracts structured data about board games.

    //       Task: Given the name of a board game, return its factions, scenarios, and expansions (if any).
    //       Output must be valid JSON only.

    //       Game: "Imperium Legends"

    //       Rules:
    //       - If the game has no factions, return an empty array for factions.
    //       - If the game has no scenarios, return an empty array for scenarios.
    //       - Always use the most common or official names.
    //       - Include expansions only if they are officially released.

    //       JSON format:
    //       {
    //         "factions": [],
    //         "scenarios": [],
    //         "expansions": []
    //       }
    //     `;

    //     const promptFactionNoExpansions = `
    //       You are an assistant that extracts structured data about board games.

    //       Task: Given the name of a board game, return its factions and scenarios (if any).
    //       Output must be valid JSON only.

    //       Game: "Imperium Legends"

    //       Rules:
    //       - If the game has no factions, return an empty array for factions.
    //       - If the game has no scenarios, return an empty array for scenarios.
    //       - Always use the most common or official names.

    //       JSON format:
    //       {
    //         "factions": [],
    //         "scenarios": []
    //       }
    //     `;

    //     // const result = await model.generateContent(promptFactionNoExpansions);
    //     // const response = result.response;
    //     // const text = response.text();
    //     // console.log(text);
    // }

    protected onSignOut() {
        this._store.dispatch(new UsersActions.SignOut()).subscribe(() => {
            this._router.navigate(['/', 'login']);
        });
    }

    protected searchHander() {
        const searchValue = this.searchControl.value ?? '';

        this._store.dispatch(new AddPlayActions.SearchGame(searchValue));
    }
}
