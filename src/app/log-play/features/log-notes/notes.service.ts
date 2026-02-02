import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NotesReturnService {
    private returnData = signal<{ notes: string | null } | null>(null);

    public setNotes(notes: string) {
        this.returnData.set({ notes });
    }

    public getNotes(): string | null {
        const data = this.returnData();
        this.returnData.set(null);
        return data?.notes || null;
    }
}
