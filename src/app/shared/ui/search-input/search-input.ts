import { Component, DestroyRef, effect, inject, input, output, ChangeDetectionStrategy } from '@angular/core';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-search-input',
    templateUrl: './search-input.html',
    styleUrls: ['./search-input.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        MatIcon,
        ReactiveFormsModule,
        MatButtonModule
    ]
})
export class SearchInput {
    private _destroyRef = inject(DestroyRef);

    public value = input('');
    public debounceTime = input(0);

    public minLength = input(0);


    protected searchControl = new FormControl<string>('', { nonNullable: true });

    searchHandler = output<string>();
    searchClear = output<void>();

    constructor() {
        effect(() => {
            const val = this.value();
            if (this.searchControl.value !== val) {
                this.searchControl.setValue(val, { emitEvent: false });
            }
        });

        this.searchControl.valueChanges.pipe(
            debounceTime(this.debounceTime()),
            distinctUntilChanged(),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe((value) => {
            if (value.length >= this.minLength() || value === '') {
                this.searchHandler.emit(value);
            }

            if (value === '') {
                this.searchClear.emit();
            }
        });


    }

    protected clearSearch(): void {
        this.searchControl.setValue('');
        this.searchHandler.emit('');
    }
}
