import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';

import { MemberDetailComponent } from './member-detail';

describe('MemberDetailComponent', () => {
  let component: MemberDetailComponent;
  let fixture: ComponentFixture<MemberDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MemberDetailComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideAnimations(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'm1' } } },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(MemberDetailComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should detect overdue dates', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    expect(component.isOverdue(pastDate.toISOString())).toBe(true);
  });

  it('should not flag future dates as overdue', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    expect(component.isOverdue(futureDate.toISOString())).toBe(false);
  });

  it('should calculate days overdue correctly', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 3);
    const days = component.getDaysOverdue(pastDate.toISOString());
    expect(days).toBeGreaterThanOrEqual(3);
    expect(days).toBeLessThanOrEqual(4);
  });

  it('should return 0 days overdue for future dates', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    expect(component.getDaysOverdue(futureDate.toISOString())).toBe(0);
  });

  it('should handle undefined due dates', () => {
    expect(component.isOverdue(undefined)).toBe(false);
    expect(component.getDaysOverdue(undefined)).toBe(0);
  });
});
