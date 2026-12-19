import { TestBed } from '@angular/core/testing';

import { PlansCatalogService } from './plans-catalog.service';

describe('PlansCatalogService', () => {
  let service: PlansCatalogService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PlansCatalogService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
