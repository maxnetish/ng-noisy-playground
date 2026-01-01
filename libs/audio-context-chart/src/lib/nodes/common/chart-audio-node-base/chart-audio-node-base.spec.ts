import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartAudioNodeBase } from './chart-audio-node-base';

describe('ChartAudioNodeBase', () => {
  let component: ChartAudioNodeBase;
  let fixture: ComponentFixture<ChartAudioNodeBase>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartAudioNodeBase]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChartAudioNodeBase);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
