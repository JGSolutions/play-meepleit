import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { letterColors } from './monogram.utils';

@Component({
    selector: 'app-monogram',
    templateUrl: './monogram.html',
    styleUrls: ['./monogram.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[style.background-color]': '$backgroundColor()'
    }
})
export class MonogramComponent {
    public letter = input<string>('');

    protected $backgroundColor = computed(() => {
        const char = this.letter()?.charAt(0).toUpperCase() as keyof typeof letterColors;
        return letterColors[char] || 'var(--mat-sys-secondary-container)';
    });
}
