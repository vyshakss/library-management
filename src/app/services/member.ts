import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, catchError, of, map, tap, take } from 'rxjs';
import { Member } from '../models/member.model';
import { PaginatedResult } from './book';

@Injectable({
  providedIn: 'root',
})
export class MemberService {
  private apiUrl = '/api/members';
  private membersSubject = new BehaviorSubject<Member[]>([]);
  private isLoggedIn = new BehaviorSubject<boolean>(false);
  private currentMember = new BehaviorSubject<Member | null>(null);

  constructor(private http: HttpClient) {
    this.loadMembers();
  }

  private loadMembers(): void {
    this.http
      .get<Member[]>(this.apiUrl)
      .pipe(catchError(() => of(this.getFallbackMembers())))
      .subscribe((members) => this.membersSubject.next(members));
  }

  getMembers(): Observable<Member[]> {
    return this.membersSubject.asObservable();
  }

  /**
   * Fetch members from the server with pagination.
   * json-server returns total count in the X-Total-Count header.
   */
  getMembersPaginated(page: number, limit: number): Observable<PaginatedResult<Member>> {
    return this.http
      .get<Member[]>(`${this.apiUrl}?_page=${page}&_limit=${limit}`, { observe: 'response' })
      .pipe(
        map((response: HttpResponse<Member[]>) => {
          const totalCount = parseInt(response.headers.get('X-Total-Count') || '0', 10);
          return {
            data: response.body || [],
            totalCount,
          };
        }),
        catchError(() => {
          // Fallback to client-side pagination from cached data
          const allMembers = this.membersSubject.value;
          const start = (page - 1) * limit;
          return of({
            data: allMembers.slice(start, start + limit),
            totalCount: allMembers.length,
          });
        })
      );
  }

  getMemberById(id: string): Observable<Member | undefined> {
    return this.membersSubject.pipe(map((members) => members.find((m) => m.id === id)));
  }

  addMember(member: Member): Observable<Member> {
    return this.http.post<Member>(this.apiUrl, member).pipe(
      tap((newMember) => {
        const current = this.membersSubject.value;
        this.membersSubject.next([...current, newMember]);
      }),
      catchError(() => {
        const current = this.membersSubject.value;
        this.membersSubject.next([...current, member]);
        return of(member);
      })
    );
  }

  updateMember(member: Member): Observable<Member> {
    return this.http.put<Member>(`${this.apiUrl}/${member.id}`, member).pipe(
      tap((updatedMember) => {
        const current = this.membersSubject.value;
        const index = current.findIndex((m) => m.id === updatedMember.id);
        if (index !== -1) {
          current[index] = updatedMember;
          this.membersSubject.next([...current]);
        }
      }),
      catchError(() => {
        const current = this.membersSubject.value;
        const index = current.findIndex((m) => m.id === member.id);
        if (index !== -1) {
          current[index] = member;
          this.membersSubject.next([...current]);
        }
        return of(member);
      })
    );
  }

  deleteMember(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        const current = this.membersSubject.value.filter((m) => m.id !== id);
        this.membersSubject.next(current);
        // If deleted member is the currently logged-in member, log out
        const currentMember = this.currentMember.value;
        if (currentMember && currentMember.id === id) {
          this.logout();
        }
      }),
      catchError(() => {
        const current = this.membersSubject.value.filter((m) => m.id !== id);
        this.membersSubject.next(current);
        return of(void 0);
      })
    );
  }

  // Simple auth simulation
  login(memberId: string): Observable<boolean> {
    return this.getMemberById(memberId).pipe(
      take(1),
      map((member) => {
        if (member) {
          this.isLoggedIn.next(true);
          this.currentMember.next(member);
          return true;
        }
        return false;
      })
    );
  }

  logout(): void {
    this.isLoggedIn.next(false);
    this.currentMember.next(null);
  }

  getIsLoggedIn(): Observable<boolean> {
    return this.isLoggedIn.asObservable();
  }

  getIsLoggedInValue(): boolean {
    return this.isLoggedIn.value;
  }

  getCurrentMember(): Observable<Member | null> {
    return this.currentMember.asObservable();
  }

  getCurrentMemberValue(): Member | null {
    return this.currentMember.value;
  }

  addBorrowedBook(memberId: string, bookId: string): void {
    const members = this.membersSubject.value;
    const member = members.find((m) => m.id === memberId);
    if (member && !member.borrowedBooks.includes(bookId)) {
      member.borrowedBooks = [...member.borrowedBooks, bookId];
      this.membersSubject.next([...members]);
      this.http
        .put<Member>(`${this.apiUrl}/${memberId}`, member)
        .pipe(catchError(() => of(member)))
        .subscribe();
    }
  }

  removeBorrowedBook(memberId: string, bookId: string): void {
    const members = this.membersSubject.value;
    const member = members.find((m) => m.id === memberId);
    if (member) {
      member.borrowedBooks = member.borrowedBooks.filter((id) => id !== bookId);
      this.membersSubject.next([...members]);
      this.http
        .put<Member>(`${this.apiUrl}/${memberId}`, member)
        .pipe(catchError(() => of(member)))
        .subscribe();
    }
  }

  private getFallbackMembers(): Member[] {
    return [
      {
        id: '101',
        name: 'John Doe',
        email: 'john.doe@example.com',
        membershipDate: '2023-01-15T00:00:00.000Z',
        borrowedBooks: ['3'],
      },
      {
        id: '102',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        membershipDate: '2023-05-20T00:00:00.000Z',
        borrowedBooks: ['7'],
      },
      {
        id: '103',
        name: 'Alice Johnson',
        email: 'alice.johnson@example.com',
        membershipDate: '2024-03-10T00:00:00.000Z',
        borrowedBooks: [],
      },
      {
        id: '104',
        name: 'Bob Williams',
        email: 'bob.williams@example.com',
        membershipDate: '2024-08-22T00:00:00.000Z',
        borrowedBooks: [],
      },
    ];
  }
}
