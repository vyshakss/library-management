import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { MemberService } from './member';
import { Member } from '../models/member.model';

describe('MemberService', () => {
  let service: MemberService;
  let httpMock: HttpTestingController;

  const mockMembers: Member[] = [
    {
      id: '101',
      name: 'John Doe',
      email: 'john@example.com',
      membershipDate: '2023-01-15T00:00:00.000Z',
      borrowedBooks: ['3'],
    },
    {
      id: '102',
      name: 'Jane Smith',
      email: 'jane@example.com',
      membershipDate: '2023-05-20T00:00:00.000Z',
      borrowedBooks: [],
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpMock = TestBed.inject(HttpTestingController);
    service = TestBed.inject(MemberService);

    // Handle the initial loadMembers() call from constructor
    const req = httpMock.expectOne('/api/members');
    req.flush(mockMembers);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load members from API on creation', async () => {
    const members = await firstValueFrom(service.getMembers());
    expect(members.length).toBe(2);
    expect(members[0].name).toBe('John Doe');
  });

  it('should get member by id', async () => {
    const member = await firstValueFrom(service.getMemberById('101'));
    expect(member).toBeDefined();
    expect(member!.name).toBe('John Doe');
    expect(member!.borrowedBooks).toContain('3');
  });

  it('should return undefined for non-existent member id', async () => {
    const member = await firstValueFrom(service.getMemberById('999'));
    expect(member).toBeUndefined();
  });

  it('should add a member via API', async () => {
    const newMember: Member = {
      id: '105',
      name: 'Bob',
      email: 'bob@test.com',
      membershipDate: new Date().toISOString(),
      borrowedBooks: [],
    };

    const addPromise = firstValueFrom(service.addMember(newMember));
    const req = httpMock.expectOne('/api/members');
    expect(req.request.method).toBe('POST');
    req.flush(newMember);

    const result = await addPromise;
    expect(result.name).toBe('Bob');

    const members = await firstValueFrom(service.getMembers());
    expect(members.length).toBe(3);
  });

  it('should login with valid member id', async () => {
    const success = await firstValueFrom(service.login('101'));
    expect(success).toBe(true);
    expect(service.getIsLoggedInValue()).toBe(true);
    expect(service.getCurrentMemberValue()?.name).toBe('John Doe');
  });

  it('should fail login with invalid member id', async () => {
    const success = await firstValueFrom(service.login('999'));
    expect(success).toBe(false);
    expect(service.getIsLoggedInValue()).toBe(false);
    expect(service.getCurrentMemberValue()).toBeNull();
  });

  it('should logout correctly', async () => {
    await firstValueFrom(service.login('101'));
    expect(service.getIsLoggedInValue()).toBe(true);

    service.logout();
    expect(service.getIsLoggedInValue()).toBe(false);
    expect(service.getCurrentMemberValue()).toBeNull();
  });

  it('should add borrowed book to member', async () => {
    service.addBorrowedBook('102', '5');

    const req = httpMock.expectOne('/api/members/102');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.borrowedBooks).toContain('5');
    req.flush(req.request.body);

    const member = await firstValueFrom(service.getMemberById('102'));
    expect(member!.borrowedBooks).toContain('5');
  });

  it('should not add duplicate borrowed book', () => {
    // Member 101 already has book '3'
    service.addBorrowedBook('101', '3');
    // No HTTP request should be made since the book is already borrowed
    httpMock.expectNone('/api/members/101');
  });

  it('should remove borrowed book from member', async () => {
    service.removeBorrowedBook('101', '3');

    const req = httpMock.expectOne('/api/members/101');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.borrowedBooks).not.toContain('3');
    req.flush(req.request.body);

    const member = await firstValueFrom(service.getMemberById('101'));
    expect(member!.borrowedBooks).not.toContain('3');
  });

  it('should delete a member via API', async () => {
    const deletePromise = firstValueFrom(service.deleteMember('102'));
    const req = httpMock.expectOne('/api/members/102');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    await deletePromise;

    const members = await firstValueFrom(service.getMembers());
    expect(members.length).toBe(1);
    expect(members.find((m) => m.id === '102')).toBeUndefined();
  });

  it('should auto-logout when deleting the logged-in member', async () => {
    // Login first
    await firstValueFrom(service.login('101'));
    expect(service.getIsLoggedInValue()).toBe(true);

    // Delete the logged-in member
    const deletePromise = firstValueFrom(service.deleteMember('101'));
    const req = httpMock.expectOne('/api/members/101');
    req.flush(null);
    await deletePromise;

    expect(service.getIsLoggedInValue()).toBe(false);
    expect(service.getCurrentMemberValue()).toBeNull();
  });

  it('should initially be logged out', () => {
    expect(service.getIsLoggedInValue()).toBe(false);
    expect(service.getCurrentMemberValue()).toBeNull();
  });
});
