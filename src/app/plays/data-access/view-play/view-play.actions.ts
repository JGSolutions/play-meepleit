export class FetchPlay {
    static readonly type = '[ViewPlay] FetchPlay';
    constructor(public id: string) { }
}

export class SetSessionPlayByProperty {
    static readonly type = '[ViewPlay] SetSessionPlayByProperty';
    constructor(public id: string, public value: string, public property: string) { }
}
