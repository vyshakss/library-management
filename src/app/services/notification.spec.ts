import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';

import { NotificationService } from './notification';

describe('NotificationService', () => {
  let service: NotificationService;
  let snackBarSpy: {
    open: ReturnType<typeof vi.fn>;
    dismiss: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    snackBarSpy = {
      open: vi.fn(),
      dismiss: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        { provide: MatSnackBar, useValue: snackBarSpy },
      ],
    });
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should show success notification with correct config', () => {
    service.showSuccess('Book added!');
    expect(snackBarSpy.open).toHaveBeenCalledWith('Book added!', 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-success'],
    });
  });

  it('should show error notification with longer duration', () => {
    service.showError('Something failed');
    expect(snackBarSpy.open).toHaveBeenCalledWith('Something failed', 'Close', {
      duration: 5000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-error'],
    });
  });

  it('should show info notification', () => {
    service.showInfo('FYI');
    expect(snackBarSpy.open).toHaveBeenCalledWith('FYI', 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-info'],
    });
  });

  it('should show warning notification', () => {
    service.showWarning('Careful!');
    expect(snackBarSpy.open).toHaveBeenCalledWith('Careful!', 'Close', {
      duration: 4000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-warning'],
    });
  });

  it('should allow custom duration', () => {
    service.showSuccess('Quick!', 1000);
    expect(snackBarSpy.open).toHaveBeenCalledWith('Quick!', 'Close', {
      duration: 1000,
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['snackbar-success'],
    });
  });

  it('should dismiss snackbar on clear()', () => {
    service.clear();
    expect(snackBarSpy.dismiss).toHaveBeenCalled();
  });
});
