export interface BoardGameStateModel {
    boardGameById: Record<string, IBoardGame>;
}

export interface IBoardGame {
    gameId: string;
    gameName: string;
    gameImage: string;
    categories: string[];
    mechanics: string[];
    yearPublished: number;
    publisher: string[];
    designer: string;
}
