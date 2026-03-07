import { Component, output } from '@angular/core';
import { MatListModule } from '@angular/material/list';

@Component({
    selector: 'app-options-list-content',
    templateUrl: 'options-list-content.html',
    imports: [MatListModule],
})
export class OptionsListContent {
    readonly itemClick = output<void>();

    onItemClick(event: MouseEvent): void {
        event.preventDefault();
        this.itemClick.emit();
    }
}
