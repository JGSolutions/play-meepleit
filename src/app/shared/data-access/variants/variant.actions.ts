import { EVariantSource, EVariantType } from "./variant.types";

export class FetchExpansionsForGameFromBgg {
    static readonly type = '[Variant] FetchExpansionsForGameFromBgg';
    constructor(public gameId: string) { }
}

export class FetchVariantsForGame {
    static readonly type = '[Variant] FetchVariantsForGame';
    constructor(public gameIds: string[]) { }
}

export class AddVariant {
    static readonly type = '[Variant] AddVariant';
    constructor(
        public gameId: string,
        public name: string,
        public type: EVariantType,
        public source: EVariantSource) {}
}

export class EditVariant {
    static readonly type = '[Variant] EditVariant';
    constructor(
        public gameId: string,
        public variantId: string,
        public name: string) {}
}
