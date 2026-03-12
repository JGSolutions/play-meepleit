import { Signal } from "@angular/core";
import { IOptionsListContent } from "./options-list-content.types";

export interface IOptionListData {
    gameId: string;
    list: Signal<IOptionsListContent[]>;
    title?: string;
}
