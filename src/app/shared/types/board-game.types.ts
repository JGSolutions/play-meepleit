export interface IGameBoardDetail {
    bestPlayerCount: string;
    description: string;
    designer: string;
    id: string;
    name: string;
    image: string;
    thumbnail: string;
    categories: string[];
    mechanics: string[];
    yearPublished: number;
    rank: number;
    rating: number;
    publisher: string[];
    minPlayers: number;
    maxPlayers: number;
    minPlayTime: number;
    maxPlayTime: number;
    weight: number;
    type: string;
}

export interface IGameFeatureDetails {
    factions: string[];
    scenarios: string[];
}
