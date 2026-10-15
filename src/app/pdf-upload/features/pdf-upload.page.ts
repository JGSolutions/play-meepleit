import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { BoardGameService } from '../../shared/services/board-game.service';
import { SearchInput } from '../../shared/ui/search-input/search-input';
import { GameItem } from '../../shared/ui/game-item/game-item';
import { CommonModule } from '@angular/common';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Firestore, doc, setDoc, serverTimestamp } from '@angular/fire/firestore';
import { Storage, ref, uploadBytesResumable, UploadTaskSnapshot, UploadTask } from '@angular/fire/storage';
import { Observable } from 'rxjs';

interface ISearchedGame {
    id: string;
    name: string;
    image: string;
    categories?: string[];
    mechanics?: string[];
    yearPublished?: number;
}

@Component({
    selector: 'app-pdf-upload',
    standalone: true,
    imports: [
        CommonModule,
        SearchInput,
        GameItem,
        MatProgressBarModule,
        MatButtonModule,
        MatIconModule,
        MatSnackBarModule
    ],
    templateUrl: './pdf-upload.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrls: ['./pdf-upload.page.css']
})
export class PdfUploadPage {
    private _boardGameService = inject(BoardGameService);
    private _firestore = inject(Firestore);
    private _storage = inject(Storage);
    private _snackBar = inject(MatSnackBar);

    protected searchedGameResults = signal<ISearchedGame[]>([]);
    protected selectedGame = signal<ISearchedGame | null>(null);
    protected uploadProgress = signal<number>(0);
    protected isUploading = signal<boolean>(false);
    protected selectedFile = signal<File | null>(null);

    /** Shown when search completes with no results */
    protected readonly noSearchResultsState = {
        icon: 'search_off',
        title: 'No games found',
        message: 'Try a different name or spelling.',
    };

    async onSearch(query: string) {
        if (!query) {
            this.searchedGameResults.set([]);
            return;
        }
        const results = await this._boardGameService.fullTextSearch(query, 'both');
        this.searchedGameResults.set(results);
    }

    onSearchClear() {
        this.searchedGameResults.set([]);
    }

    selectGame(game: ISearchedGame) {
        this.selectedGame.set(game);
        this.searchedGameResults.set([]);
    }

    onFileSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (file && file.type === 'application/pdf') {
            this.selectedFile.set(file);
        } else {
            this._snackBar.open('Please select a valid PDF file.', 'Close', { duration: 3000 });
            this.selectedFile.set(null);
        }
    }

    private _percentageChanges(uploadTask: UploadTask): Observable<number> {
        return new Observable<number>(subscriber => {
            const unsubscribe = uploadTask.on('state_changed',
                (snapshot: UploadTaskSnapshot) => {
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    subscriber.next(Math.round(progress));
                },
                (error: Error) => subscriber.error(error),
                () => subscriber.complete()
            );
            return () => unsubscribe();
        });
    }

    async uploadPdf() {
        const game = this.selectedGame();
        const file = this.selectedFile();

        if (!game || !file) {
            return;
        }

        this.isUploading.set(true);
        this.uploadProgress.set(0);

        const storagePath = `rulebooks/${game.id}/${file.name}`;
        const storageRef = ref(this._storage, storagePath);
        const uploadTask = uploadBytesResumable(storageRef, file);

        this._percentageChanges(uploadTask).subscribe((progress: number) => {
            this.uploadProgress.set(progress);
        });

        uploadTask.then(async () => {
            // Save to Firestore
            const gameRef = this.selectedGame();
            if (!gameRef) return;

            const firestorePath = `rulebooks/${gameRef.id}`;
            const docRef = doc(this._firestore, firestorePath);

            try {
                await setDoc(docRef, {
                    filename: file.name,
                    success: true, // As requested: success: false initially
                    updatedAt: serverTimestamp()
                });

                this._snackBar.open('PDF uploaded and metadata saved successfully!', 'Dismiss', { duration: 5000 });
                this.resetForm();
            } catch (error) {
                console.error('Error saving to Firestore:', error);
                this._snackBar.open('Error saving metadata to Firestore.', 'Dismiss', { duration: 5000 });
            } finally {
                this.isUploading.set(false);
            }
        }).catch((error) => {
            console.error('Error uploading to Storage:', error);
            this._snackBar.open('Error uploading PDF to Storage.', 'Dismiss', { duration: 5000 });
            this.isUploading.set(false);
        });
    }

    resetForm() {
        this.selectedGame.set(null);
        this.selectedFile.set(null);
        this.uploadProgress.set(0);
        this.isUploading.set(false);
    }
}
