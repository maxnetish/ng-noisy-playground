import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AudioDestinationNodeChart } from './audio-destination-node-chart';

describe('AudioDestinationNodeChart', () => {
  let component: AudioDestinationNodeChart;
  let fixture: ComponentFixture<AudioDestinationNodeChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AudioDestinationNodeChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AudioDestinationNodeChart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
