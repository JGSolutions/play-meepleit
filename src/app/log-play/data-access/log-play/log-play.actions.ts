import { IOutcome } from "../../../shared/types/plays.types";
import { ILogPlayExpansion, ILogPlayGame } from "./log-play.types";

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
        public data: ILogPlayGame,
        public uid: string
    ) {}
}

export class SetSelectedExpansion {
    static readonly type = '[LogPlay] SetSelectedExpansion';
    constructor(
        public data: ILogPlayExpansion
    ) {}
}

export class SetSelectFaction {
    static readonly type = '[LogPlay] SetSelectFaction';
    constructor(public name: string) {}
}

export class SetSelectedScenario {
    static readonly type = '[LogPlay] SetSelectedScenario';
    constructor(public name: string) {}
}

export class SetSelectedOutcome {
    static readonly type = '[LogPlay] SetSelectedOutcome';
    constructor(public outcome: IOutcome) {}
}

export class SetSelectedSolo {
    static readonly type = '[LogPlay] SetSelectedSolo';
    constructor(public value: boolean) {}
}

export class ResetLogPlayState {
    static readonly type = '[LogPlay] ResetLogPlayState';
}
