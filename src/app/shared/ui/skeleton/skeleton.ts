import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
    selector: 'app-skeleton',
    standalone: true,
    template: ``,
    styles: [`
        :host {
            display: block;
            background: linear-gradient(
                90deg,
                rgba(255, 255, 255, 0.05) 25%,
                rgba(255, 255, 255, 0.1) 37%,
                rgba(255, 255, 255, 0.05) 63%
            );
            background-size: 400% 100%;
            animation: shimmer 1.4s ease infinite;
            border-radius: 4px;
            width: var(--skeleton-width, 100%);
            height: var(--skeleton-height, 16px);
        }

        :host([variant="circle"]) {
            border-radius: 50%;
            width: var(--skeleton-width, 24px);
            height: var(--skeleton-height, 24px);
        }

        @keyframes shimmer {
            0% {
                background-position: 100% 50%;
            }
            100% {
                background-position: 0 50%;
            }
        }
    `],
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[style.--skeleton-width]': 'width()',
        '[style.--skeleton-height]': 'height()',
        '[attr.variant]': 'variant()'
    }
})
export class Skeleton {
    width = input<string>();
    height = input<string>();
    variant = input<'text' | 'circle'>('text');
}
