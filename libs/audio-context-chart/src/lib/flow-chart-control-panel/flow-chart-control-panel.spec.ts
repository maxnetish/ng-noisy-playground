import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FlowChartControlPanel } from './flow-chart-control-panel';

describe('FlowChartControlPanel', () => {
  let component: FlowChartControlPanel;
  let fixture: ComponentFixture<FlowChartControlPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlowChartControlPanel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FlowChartControlPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
