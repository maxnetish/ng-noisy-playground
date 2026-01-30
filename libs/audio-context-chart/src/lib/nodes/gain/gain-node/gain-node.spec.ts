import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GainNodeChartComponent } from './gain-node';

describe('GainNode', () => {
  let component: GainNodeChartComponent;
  let fixture: ComponentFixture<GainNodeChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GainNodeChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GainNodeChartComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
