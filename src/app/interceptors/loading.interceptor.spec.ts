import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { LoadingService } from '../services/loading';
import { loadingInterceptor } from './loading.interceptor';
import { provideHttpClient as provideHttp, withInterceptors } from '@angular/common/http';

describe('loadingInterceptor', () => {
  let httpMock: HttpTestingController;
  let httpClient: HttpClient;
  let loadingService: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttp(withInterceptors([loadingInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    httpMock = TestBed.inject(HttpTestingController);
    httpClient = TestBed.inject(HttpClient);
    loadingService = TestBed.inject(LoadingService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should show loading when request starts', async () => {
    // Make a request (don't await yet)
    const promise = firstValueFrom(httpClient.get('/api/test'));

    // Loading should be true while request is pending
    const loading = await firstValueFrom(loadingService.getLoading());
    expect(loading).toBe(true);

    // Complete the request
    httpMock.expectOne('/api/test').flush({ data: 'test' });
    await promise;

    // Loading should be false after request completes
    const loadingAfter = await firstValueFrom(loadingService.getLoading());
    expect(loadingAfter).toBe(false);
  });

  it('should hide loading even on error', async () => {
    const promise = firstValueFrom(httpClient.get('/api/test')).catch(() => {});

    httpMock.expectOne('/api/test').error(new ProgressEvent('error'), { status: 500 });
    await promise;

    const loading = await firstValueFrom(loadingService.getLoading());
    expect(loading).toBe(false);
  });
});
