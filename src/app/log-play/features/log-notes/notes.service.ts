import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NotesReturnService {
    private returnData = signal<{ notes: string | null } | null>(null);

    public setNotes(notes: string) {
        this.returnData.set({ notes });
    }

    public getNotes(): { notes: string | null } | null {
        const data = this.returnData();

        if (data) {
            this.returnData.set(null);
        }

        return data;
    }
}
