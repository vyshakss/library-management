import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { LoadingService } from './loading';

describe('LoadingService', () => {
  let service: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initially not be loading', async () => {
    const loading = await firstValueFrom(service.getLoading());
    expect(loading).toBe(false);
  });

  it('should be loading after show()', async () => {
    service.show();
    const loading = await firstValueFrom(service.getLoading());
    expect(loading).toBe(true);
  });

  it('should not be loading after show() then hide()', async () => {
    service.show();
    service.hide();
    const loading = await firstValueFrom(service.getLoading());
    expect(loading).toBe(false);
  });

  it('should track multiple concurrent requests', async () => {
    service.show();
    service.show();
    service.hide(); // One request finished, but one still pending
    const loading = await firstValueFrom(service.getLoading());
    expect(loading).toBe(true);
  });

  it('should stop loading only when all requests complete', async () => {
    service.show();
    service.show();
    service.show();
    service.hide();
    service.hide();
    service.hide();
    const loading = await firstValueFrom(service.getLoading());
    expect(loading).toBe(false);
  });

  it('should not go below zero on extra hide() calls', async () => {
    service.hide();
    service.hide();
    const loading = await firstValueFrom(service.getLoading());
    expect(loading).toBe(false);
  });
});
