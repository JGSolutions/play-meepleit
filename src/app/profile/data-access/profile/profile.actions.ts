import { EDateFilter } from "./profile.types";
export class FetchPlays {
    static readonly type = '[Profile] FetchPlays';
    constructor(public authUserId: string) { }
}

export class SetDateFilter {
    static readonly type = '[Profile] SetDateFilter';
    constructor(public filter: EDateFilter) { }
}
