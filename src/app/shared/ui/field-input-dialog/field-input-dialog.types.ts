export interface IFieldInputDialogData {
    uniqueId?: string;
    title: string;
    value?: string;
    inputLabel: string;
    inputPlaceholder: string;
    applyButtonText: string;
    cancelButtonText: string;
}

export interface IFieldInputDialogResult {
    value: string;
    uniqueId: string;
}
