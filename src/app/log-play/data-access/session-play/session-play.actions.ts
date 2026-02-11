import { IScoringType } from "../../../shared/types/board-game.types";
import { IOutcome } from "../../../shared/types/plays.types";

export class FetchPlay {
    static readonly type = '[SessionPlay] FetchPlay';
    constructor(public id: string) { }
}

export class SetSessionPlayByProperty {
    static readonly type = '[SessionPlay] SetSessionPlayByProperty';
    constructor(public id: string, public value: unknown, public property: string) { }
}
export class LogPlay {
    static readonly type = '[LogPlay] LogPlay';
}

export class SearchGame {
    static readonly type = '[LogPlay] SearchGame';
    constructor(public query: string | null) {}
}
export class FetchExpansionsForGame {
    static readonly type = '[LogPlay] FetchExpansionsForGame';
    constructor(public id: string) {}
}

export class FetchFeatureGameDetails {
    static readonly type = '[LogPlay] FetchFeatureGameDetails';
    constructor(public id: string) {}
}

export class FetchGameFeatureDetailsFromFirestore {
    static readonly type = '[LogPlay] FetchGameFeatureDetailsFromFirestore';
    constructor(public id: string) {}
}

export class SetSelectedGame {
    static readonly type = '[LogPlay] SetSelectedGame';
    constructor(
        public gameId: string,
        public uid: string
    ) {}
}

export class RemoveSelectedGame {
    static readonly type = '[LogPlay] RemoveSelectedGame';
}

export class RemoveSelectedExpansion {
    static readonly type = '[LogPlay] RemoveSelectedExpansion';
    constructor(
        public keyword: string
    ) {}
}

export class SetSelectedExpansion {
    static readonly type = '[LogPlay] SetSelectedExpansion';
    constructor(
        public data: string[]
    ) {}
}

export class SetSelectFaction {
    static readonly type = '[LogPlay] SetSelectFaction';
    constructor(public name: string) {}
}


export class AddFaction {
    static readonly type = '[SessionPlay] AddFaction';
    constructor(public gameId: string, public factionName: string, public property: string) {}
}

export class EditFaction {
    static readonly type = '[SessionPlay] EditFaction';
    constructor(public gameId: string, public oldFactionName: string, public newFactionName: string, public property: string) {}
}


export class SetSelectedScenario {
    static readonly type = '[LogPlay] SetSelectedScenario';
    constructor(public name: string) {}
}

export class SetSelectedOutcome {
    static readonly type = '[LogPlay] SetSelectedOutcome';
    constructor(public outcome: IOutcome) {}
}

export class SetSelectedDate {
    static readonly type = '[LogPlay] SetSelectedDate';
    constructor(public date: Date) {}
}

export class SetNotes {
    static readonly type = '[LogPlay] SetNotes';
    constructor(public notes: string) {}
}

export class SetSelectedScore {
    static readonly type = '[LogPlay] SetSelectedScore';
    constructor(public score: number | null) {}
}

export class SetScoreType {
    static readonly type = '[LogPlay] SetScoreType';
    constructor(public scoreType: IScoringType) {}
}

export class FetchedRecentPlayedGames {
    static readonly type = '[LogPlay] FetchedRecentPlayedGames';
    constructor(public uid: string, public limit?: number) {}
}

export class ResetLogPlayState {
    static readonly type = '[LogPlay] ResetLogPlayState';
}

export class ResetSearchResults {
    static readonly type = '[LogPlay] ResetSearchResults';
}
export class ResetExpansionApiState {
    static readonly type = '[SessionPlay] ResetExpansionApiState';
}

export class FetchPersonalBestScoreForGame {
    static readonly type = '[SessionPlay] FetchPersonalBestScoreForGame';
    constructor(public uid: string, public gameId: string) {}
}
