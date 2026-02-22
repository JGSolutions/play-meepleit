export interface ExpansionStateModel {
    expansionsByGameId: Record<string, IExpansion[]>;
}

export interface IExpansion {
    id: string;
    name: string;
    image: string;
    yearPublished: number;
}
