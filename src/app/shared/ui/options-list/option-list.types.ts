import { IOptionsListContent } from "./options-list-content.types";

export interface IOptionListData {
    gameId: string;
    list: IOptionsListContent[];
    title?: string;
}
