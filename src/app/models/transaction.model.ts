import { BaseEntity } from './book.model';

export interface Transaction extends BaseEntity {
  bookId: string;
  memberId: string;
  bookTitle?: string;
  memberName?: string;
  date: Date | string;
  returnDate?: Date | string;
  type: 'borrow' | 'return';
}
