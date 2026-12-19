import { TestBed } from '@angular/core/testing';

import { SUBSCRIPTIONService } from './subscription.service';

describe('SUBSCRIPTIONService', () => {
  let service: SUBSCRIPTIONService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SUBSCRIPTIONService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
