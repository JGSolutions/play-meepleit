import { Component, inject } from "@angular/core";
import { MatBottomSheetModule, MatBottomSheetRef } from "@angular/material/bottom-sheet";
import { MatListModule } from "@angular/material/list";

@Component({
    selector: 'app-options-list',
    templateUrl: 'options-list.html',
    imports: [MatBottomSheetModule, MatListModule],
})
export class OptionsList {
    private _bottomSheetRef =
        inject<MatBottomSheetRef<OptionsList>>(MatBottomSheetRef);

    openLink(event: MouseEvent): void {
        this._bottomSheetRef.dismiss();
        event.preventDefault();
    }
}