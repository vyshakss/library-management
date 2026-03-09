import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { BehaviorSubject, of } from 'rxjs';

import { MemberListComponent } from './member-list';
import { MemberService } from '../../services/member';
import { NotificationService } from '../../services/notification';
import { Member } from '../../models/member.model';

describe('MemberListComponent', () => {
  let component: MemberListComponent;
  let fixture: ComponentFixture<MemberListComponent>;

  const mockMembers: Member[] = [
    { id: '101', name: 'John Doe', email: 'john@test.com', phone: '555-0101', membershipDate: '2025-01-15', borrowedBooks: ['1'] },
    { id: '102', name: 'Alice Smith', email: 'alice@test.com', phone: '555-0102', membershipDate: '2025-06-20', borrowedBooks: [] },
    { id: '103', name: 'Bob Williams', email: 'bob@test.com', phone: '555-0103', membershipDate: '2024-11-01', borrowedBooks: ['2', '3'] },
  ];

  const mockMemberService = {
    getMembers: () => of(mockMembers),
    getMembersPaginated: vi.fn().mockReturnValue(of({ data: mockMembers, totalCount: 3 })),
    deleteMember: vi.fn().mockReturnValue(of(void 0)),
  };

  const mockNotificationService = {
    showSuccess: vi.fn(),
    showError: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [MemberListComponent],
      providers: [
        provideRouter([]),
        provideAnimations(),
        { provide: MemberService, useValue: mockMemberService },
        { provide: NotificationService, useValue: mockNotificationService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have correct displayed columns', () => {
    expect(component.displayedColumns).toEqual([
      'id', 'name', 'email', 'phone', 'membershipDate', 'borrowedBooks', 'actions',
    ]);
  });

  it('should initialize with default pagination', () => {
    expect(component.pageSize).toBe(10);
    expect(component.pageIndex).toBe(0);
  });

  it('should initialize with default sort state', () => {
    expect(component.sortActive).toBe('name');
    expect(component.sortDirection).toBe('asc');
  });

  it('should load page on init', () => {
    expect(mockMemberService.getMembersPaginated).toHaveBeenCalledWith(1, 10);
  });

  it('should update pagination on page change', () => {
    component.onPageChange({ pageIndex: 2, pageSize: 25, length: 100 });
    expect(component.pageIndex).toBe(2);
    expect(component.pageSize).toBe(25);
    expect(mockMemberService.getMembersPaginated).toHaveBeenCalledWith(3, 25);
  });

  it('should update sort state and reset page on sort change', () => {
    component.pageIndex = 5;
    component.onSortChange({ active: 'email', direction: 'desc' });
    expect(component.sortActive).toBe('email');
    expect(component.sortDirection).toBe('desc');
    expect(component.pageIndex).toBe(0);
  });

  it('should sort members by name ascending', () => {
    component.sortActive = 'name';
    component.sortDirection = 'asc';
    const sorted = component.getSortedMembers(mockMembers);
    expect(sorted[0].name).toBe('Alice Smith');
    expect(sorted[1].name).toBe('Bob Williams');
    expect(sorted[2].name).toBe('John Doe');
  });

  it('should sort members by name descending', () => {
    component.sortActive = 'name';
    component.sortDirection = 'desc';
    const sorted = component.getSortedMembers(mockMembers);
    expect(sorted[0].name).toBe('John Doe');
    expect(sorted[2].name).toBe('Alice Smith');
  });

  it('should sort members by borrowed books count', () => {
    component.sortActive = 'borrowedBooks';
    component.sortDirection = 'desc';
    const sorted = component.getSortedMembers(mockMembers);
    expect(sorted[0].id).toBe('103'); // 2 books
    expect(sorted[1].id).toBe('101'); // 1 book
    expect(sorted[2].id).toBe('102'); // 0 books
  });

  it('should sort members by membership date', () => {
    component.sortActive = 'membershipDate';
    component.sortDirection = 'asc';
    const sorted = component.getSortedMembers(mockMembers);
    expect(sorted[0].id).toBe('103'); // 2024-11-01
    expect(sorted[1].id).toBe('101'); // 2025-01-15
    expect(sorted[2].id).toBe('102'); // 2025-06-20
  });

  it('should return unsorted when no sort direction', () => {
    component.sortActive = 'name';
    component.sortDirection = '';
    const sorted = component.getSortedMembers(mockMembers);
    expect(sorted[0].id).toBe(mockMembers[0].id);
  });

  it('should block deletion of member with borrowed books', () => {
    const memberWithBooks = mockMembers[0]; // has 1 borrowed book
    component.deleteMember(memberWithBooks);
    expect(mockNotificationService.showError).toHaveBeenCalledWith(
      expect.stringContaining('Cannot delete')
    );
    expect(mockMemberService.deleteMember).not.toHaveBeenCalled();
  });

  it('should set totalMembers from server response', () => {
    expect(component.totalMembers).toBe(3);
  });
});
