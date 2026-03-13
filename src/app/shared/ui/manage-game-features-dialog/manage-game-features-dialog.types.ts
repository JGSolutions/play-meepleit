export interface IManageGameFeaturesDialogData {
    variantId?: string;
    title: string;
    value?: string;
    inputLabel: string;
    inputPlaceholder: string;
    applyButtonText: string;
    cancelButtonText: string;
}

export interface IManageGameFeaturesDialogResult {
    variantName: string;
    variantId: string;
}
