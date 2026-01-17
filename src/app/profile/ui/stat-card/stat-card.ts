import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
    selector: 'app-stat-card',
    templateUrl: './stat-card.html',
    styleUrls: ['./stat-card.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCardComponent {
    @Input() caption!: string | undefined;
    @Input() caption2!: string | undefined;
    @Input() value!: string | number;
}
