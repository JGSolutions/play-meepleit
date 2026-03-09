import { EVariantSource, EVariantType } from "./variant.types";

export class FetchVariants {
    static readonly type = '[User] FetchVariants';
    constructor(public gameId: string) { }
}
export class AddFaction {
    static readonly type = '[SessionPlay] AddFaction';
    constructor(public gameId: string, public factionName: string, public property: string) {}
}

export class EditFaction {
    static readonly type = '[SessionPlay] EditFaction';
    constructor(public gameId: string, public oldFactionName: string, public newFactionName: string, public property: string) {}
}

export class FetchVariantForGame {
    static readonly type = '[Variant] FetchVariantForGame';
    constructor(public gameId: string) { }
}

export class AddVariant {
    static readonly type = '[Variant] AddVariant';
    constructor(
        public gameId: string,
        public name: string,
        public type: EVariantType,
        public source: EVariantSource) {}
}
