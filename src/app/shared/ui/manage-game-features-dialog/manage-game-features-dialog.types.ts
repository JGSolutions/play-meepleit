export interface IManageGameFeaturesDialogData {
    gameId: string;
    title: string;
    value?: string;
    inputLabel: string;
    inputPlaceholder: string;
    applyButtonText: string;
    cancelButtonText: string;
}

export interface IManageGameFeaturesDialogResult {
    featureName: string;
    oldFeatureName?: string;
    gameId: string;
}
