import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
    selector: 'app-score-input',
    templateUrl: './score-input.html',
    styleUrls: ['./score-input.scss'],
    imports: [ReactiveFormsModule],
})
export class ScoreInput {
    public control = input.required<FormControl<number | null>>();
}
