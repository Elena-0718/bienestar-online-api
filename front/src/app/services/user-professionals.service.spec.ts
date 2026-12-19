import { TestBed } from '@angular/core/testing';

import { UserProfessionalsService } from './user-professionals.service';

describe('UserProfessionalsService', () => {
  let service: UserProfessionalsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserProfessionalsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
