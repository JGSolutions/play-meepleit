import { Component, DestroyRef, inject, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-search-input',
    templateUrl: './search-input.html',
    styleUrls: ['./search-input.scss'],
    imports: [
        MatIcon,
        ReactiveFormsModule
    ]
})
export class SearchInput {
    private _destroyRef = inject(DestroyRef);

    protected searchControl = new FormControl<string>('', { nonNullable: true });

    searchHandler = output<string>();
    searchClear = output<void>();

    constructor() {
        this.searchControl.valueChanges.pipe(
            filter((value) => value === ''),
            takeUntilDestroyed(this._destroyRef)
        ).subscribe(() => {
            this.searchClear.emit();
        });
    }

    protected onSearch(): void {
        this.searchHandler.emit(this.searchControl.value);
    }
}
