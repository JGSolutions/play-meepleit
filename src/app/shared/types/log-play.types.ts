import { FieldValue } from "@angular/fire/firestore";

export interface ILogPlay {
    game: ILogPlayGame | undefined;
    expansion: ILogPlayExpansion | undefined;
    faction: string | undefined;
    scenario: string | undefined;
    isSolo: boolean | undefined;
    won: boolean | undefined;
    uid: string | undefined;
    id?: string;
    loggedDate: FieldValue | undefined;
}

export interface ILogPlayGame {
    id: string;
    name: string;
    image: string
    categories: string[];
    mechanics: string[];
    yearPublished: number;
}

export interface ILogPlayExpansion {
    id: string;
    name: string;
    image: string;
}
