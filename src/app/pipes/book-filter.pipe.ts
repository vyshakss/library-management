import { Pipe, PipeTransform } from '@angular/core';
import { Book } from '../models/book.model';

@Pipe({
  name: 'bookFilter',
  standalone: true,
})
export class BookFilterPipe implements PipeTransform {
  transform(books: Book[] | null, filterType: string, filterValue: string): Book[] {
    if (!books || !filterValue || filterValue === 'all') {
      return books || [];
    }

    switch (filterType) {
      case 'genre':
        return books.filter((book) => book.genre.toLowerCase() === filterValue.toLowerCase());
      case 'author':
        return books.filter((book) =>
          book.author.toLowerCase().includes(filterValue.toLowerCase())
        );
      case 'title':
        return books.filter((book) =>
          book.title.toLowerCase().includes(filterValue.toLowerCase())
        );
      case 'availability':
        if (filterValue === 'available') {
          return books.filter((book) => book.isAvailable);
        } else if (filterValue === 'borrowed') {
          return books.filter((book) => !book.isAvailable);
        }
        return books;
      default:
        return books;
    }
  }
}
