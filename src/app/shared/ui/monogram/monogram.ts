import { Component, input } from '@angular/core';

@Component({
    selector: 'app-monogram',
    templateUrl: './monogram.html',
    styleUrls: ['./monogram.scss']
})
export class MonogramComponent {
    public letter = input<string>('');
}
