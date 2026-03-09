import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { take } from 'rxjs';
import { BookService } from '../../services/book';
import { NotificationService } from '../../services/notification';
import { Book, BOOK_GENRES, BookGenre } from '../../models/book.model';

@Component({
  selector: 'app-add-book',
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
  ],
  templateUrl: './add-book.html',
  styleUrl: './add-book.css',
  standalone: true,
})
export class AddBookComponent implements OnInit {
  genres: BookGenre[] = BOOK_GENRES;
  currentYear = new Date().getFullYear();

  isEditMode = false;
  editBookId = '';

  book: Partial<Book> = {
    title: '',
    author: '',
    genre: '',
    isbn: '',
    publishedYear: undefined,
    description: '',
    coverImage: '',
    isAvailable: true,
  };

  constructor(
    private bookService: BookService,
    private notificationService: NotificationService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.editBookId = id;
      this.bookService.getBookById(id).pipe(take(1)).subscribe((book) => {
        if (book) {
          this.book = { ...book };
        } else {
          this.notificationService.showError('Book not found.');
          this.router.navigate(['/books']);
        }
      });
    }
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      // Mark all fields as touched to reveal validation errors
      Object.values(form.controls).forEach((control) => control.markAsTouched());
      return;
    }

    let coverImage = this.book.coverImage || '';
    // If no cover URL provided but ISBN exists, auto-generate from Open Library
    if (!coverImage && this.book.isbn) {
      coverImage = this.getCoverUrl();
    }

    if (this.isEditMode) {
      const updatedBook: Book = {
        ...(this.book as Book),
        id: this.editBookId,
        coverImage: coverImage,
      };

      this.bookService.updateBook(updatedBook).subscribe(() => {
        this.notificationService.showSuccess(`"${updatedBook.title}" has been updated!`);
        this.router.navigate(['/books', this.editBookId]);
      });
    } else {
      const newBook: Book = {
        id: Date.now().toString(),
        title: this.book.title || '',
        author: this.book.author || '',
        genre: this.book.genre || '',
        isbn: this.book.isbn,
        publishedYear: this.book.publishedYear,
        description: this.book.description,
        coverImage: coverImage,
        isAvailable: true,
      };

      this.bookService.addBook(newBook).subscribe(() => {
        this.notificationService.showSuccess(`"${newBook.title}" has been added to the library!`);
        this.router.navigate(['/books']);
      });
    }
  }

  getCoverUrl(): string {
    if (this.book.isbn) {
      const isbn = this.book.isbn.replace(/-/g, '');
      return `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`;
    }
    return '';
  }

  onCoverError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== window.location.origin + '/no-cover.svg') {
      img.src = '/no-cover.svg';
    }
  }

  onCoverLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src.includes('no-cover.svg')) return;
    if (img.naturalWidth <= 1 && img.naturalHeight <= 1) {
      img.src = '/no-cover.svg';
    }
  }
}
