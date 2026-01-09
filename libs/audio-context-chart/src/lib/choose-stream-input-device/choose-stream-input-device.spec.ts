import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChooseStreamInputDevice } from './choose-stream-input-device';
import { TuiButton, TuiDataList, TuiDataListComponent, TuiDropdown } from '@taiga-ui/core';
import { TuiChevron } from '@taiga-ui/kit';

describe('ChooseStreamInputDevice', () => {
  let component: ChooseStreamInputDevice;
  let fixture: ComponentFixture<ChooseStreamInputDevice>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ChooseStreamInputDevice,
        TuiButton,
        TuiChevron,
        TuiDataListComponent,
        TuiDropdown,
        TuiDataList,
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChooseStreamInputDevice);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
