import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

@Component({
    selector: 'app-profile-game-image',
    templateUrl: './profile-game-image.html',
    styleUrls: ['./profile-game-image.scss'],
    standalone: true,
    imports: [NgOptimizedImage],
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfileGameImage {
    public id = input<string>();
    public name = input<string>();
    public image = input<string>();
    public secondaryLabel = input<unknown>();
    public priority = input<boolean>(false);

    itemClickHandler = output<string>();

    protected itemClick() {
        this.itemClickHandler.emit(this.id() as string);
    }
}
