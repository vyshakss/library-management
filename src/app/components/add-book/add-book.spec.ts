import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';

import { AddBookComponent } from './add-book';

describe('AddBookComponent', () => {
  let component: AddBookComponent;
  let fixture: ComponentFixture<AddBookComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddBookComponent],
      providers: [provideHttpClient(), provideRouter([]), provideAnimations()],
    }).compileComponents();

    fixture = TestBed.createComponent(AddBookComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should generate cover URL from ISBN', () => {
    component.book.isbn = '978-0-13-468599-1';
    const url = component.getCoverUrl();
    expect(url).toBe('https://covers.openlibrary.org/b/isbn/9780134685991-L.jpg');
  });

  it('should return empty string for cover URL when no ISBN', () => {
    component.book.isbn = '';
    expect(component.getCoverUrl()).toBe('');
  });

  it('should strip all hyphens from ISBN in cover URL', () => {
    component.book.isbn = '0-321-12521-5';
    const url = component.getCoverUrl();
    expect(url).toBe('https://covers.openlibrary.org/b/isbn/0321125215-L.jpg');
  });

  it('should set currentYear to the actual current year', () => {
    expect(component.currentYear).toBe(new Date().getFullYear());
  });
});
