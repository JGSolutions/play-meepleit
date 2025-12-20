import { ISelectedLogPlay } from "../../../log-play/data-access/log-play/log-play.types";

export interface ListPlaysStateModel {
    plays: ISelectedLogPlay[] | undefined;
}
