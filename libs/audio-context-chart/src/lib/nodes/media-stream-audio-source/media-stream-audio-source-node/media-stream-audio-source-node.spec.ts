import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaStreamAudioSourceNodeChartComponent } from './media-stream-audio-source-node';

describe('MediaStreamAudioSourceNode', () => {
  let component: MediaStreamAudioSourceNodeChartComponent;
  let fixture: ComponentFixture<MediaStreamAudioSourceNodeChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaStreamAudioSourceNodeChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MediaStreamAudioSourceNodeChartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
