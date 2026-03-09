import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HighlightPopularDirective } from './highlight-popular.directive';

@Component({
  template: `<div [appHighlightPopular]="isPopular">Test</div>`,
  imports: [HighlightPopularDirective],
  standalone: true,
})
class TestHostComponent {
  isPopular = false;
}

describe('HighlightPopularDirective', () => {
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
    // Initial stable change detection
    fixture.detectChanges();
  });

  function updateAndDetect() {
    // Use changeDetectorRef to mark for check, then run CD
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  }

  it('should create the host component', () => {
    expect(component).toBeTruthy();
  });

  it('should not apply styles when not popular', () => {
    expect(divElement.style.border).toBe('');
    expect(divElement.style.boxShadow).toBe('');
  });

  it('should apply gold border and shadow when popular', () => {
    component.isPopular = true;
    updateAndDetect();

    expect(divElement.style.border).toContain('solid');
    expect(divElement.style.boxShadow).toBeTruthy();
  });

  it('should remove styles when popularity changes from true to false', () => {
    component.isPopular = true;
    updateAndDetect();
    expect(divElement.style.border).toContain('solid');

    component.isPopular = false;
    updateAndDetect();
    expect(divElement.style.border).toBe('');
    expect(divElement.style.boxShadow).toBe('');
  });
});
