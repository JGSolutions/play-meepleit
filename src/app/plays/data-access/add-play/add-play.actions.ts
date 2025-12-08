export namespace AddPlayActions {
    export class AddPlay {
        static readonly type = '[AddPlay] AddPlay';
    }

    export class SearchGame {
        static readonly type = '[AddPlay] SearchGame';
        constructor(public query: string | null) {}
    }
}
