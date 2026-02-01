import { EDateFilter, IStartEndDateFilter } from "./profile.types";
export class FetchSessionPlays {
    static readonly type = '[Profile] FetchSessionPlays';
    constructor(public authUserId: string, public dates: IStartEndDateFilter) { }
}

export class FetchTotalSessionPlaysCount {
    static readonly type = '[Profile] FetchTotalSessionPlaysCount';
    constructor(public uid: string) { }
}

export class SetDateFilter {
    static readonly type = '[Profile] SetDateFilter';
    constructor(public filter: EDateFilter, public month?: string) { }
}
