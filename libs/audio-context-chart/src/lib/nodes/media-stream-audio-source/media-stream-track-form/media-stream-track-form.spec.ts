import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaStreamTrackForm } from './media-stream-track-form';

describe('MediaStreamTrackForm', () => {
  let component: MediaStreamTrackForm;
  let fixture: ComponentFixture<MediaStreamTrackForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaStreamTrackForm]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MediaStreamTrackForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
