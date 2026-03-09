import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HighlightOverdueDirective } from './highlight-overdue.directive';

@Component({
  template: `<div [appHighlightOverdue]="dueDate">Test</div>`,
  imports: [HighlightOverdueDirective],
  standalone: true,
})
class TestHostComponent {
  dueDate: string | undefined;
}

describe('HighlightOverdueDirective', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;
  let divElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    component = fixture.componentInstance;
    divElement = fixture.nativeElement.querySelector('div');
    fixture.detectChanges();
  });

  function updateAndDetect() {
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  it('should create the host component', () => {
    expect(component).toBeTruthy();
  });

  it('should not apply styles when no due date', () => {
    expect(divElement.style.border).toBe('');
    expect(divElement.style.backgroundColor).toBe('');
  });

  it('should apply red border for overdue dates', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    component.dueDate = pastDate.toISOString();
    updateAndDetect();

    expect(divElement.style.border).toContain('solid');
    expect(divElement.style.backgroundColor).toBeTruthy();
  });

  it('should not apply styles for future due dates', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    component.dueDate = futureDate.toISOString();
    updateAndDetect();

    expect(divElement.style.border).toBe('');
    expect(divElement.style.backgroundColor).toBe('');
  });

  it('should remove styles when due date is cleared', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);
    component.dueDate = pastDate.toISOString();
    updateAndDetect();
    expect(divElement.style.border).toContain('solid');

    component.dueDate = undefined;
    updateAndDetect();
    expect(divElement.style.border).toBe('');
    expect(divElement.style.backgroundColor).toBe('');
  });

  it('should update styles when date changes from future to past', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    component.dueDate = futureDate.toISOString();
    updateAndDetect();
    expect(divElement.style.border).toBe('');

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 3);
    component.dueDate = pastDate.toISOString();
    updateAndDetect();
    expect(divElement.style.border).toContain('solid');
  });
});
