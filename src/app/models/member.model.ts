import { BaseEntity } from './book.model';

export interface Member extends BaseEntity {
  name: string;
  email: string;
  phone?: string;
  membershipDate: Date | string;
  borrowedBooks: string[];
}
