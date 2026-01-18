import { AbstractControl, FormArray, FormControl, FormGroup } from '@angular/forms';

const capabilityNameMapping: Record<string, string> = {
  channelCount: 'Channel count',
  echoCancellation: 'Echo cancellation',
  autoGainControl: 'Auto gain',
  noiseSuppression: 'Noise supression',
  sampleRate: 'Sample rate',
  sampleSize: 'Sample size',
  latency: 'Latency',
  voiceIsolation: 'Voice isolation',
  volume: 'Volume',
};

export const capabilityOptionMapping: Record<string, string> = {
  [String(true)]: 'On',
  [String(false)]: 'Off',
  all: 'All',
  ['remote-only']: 'Remote',
};

// Params for number input controls by capability code.
// If omitted, we try to assume params by capability options
const capabilityNumberOption: Record<string, MediaStreamAudioTrackSettingMeta['numberOptions']> = {
  volume: {
    precision: 2,
  },
};

export type MediaStreamAudioTrackForm = ReturnType<typeof createMediaStreamAudioTrackForm>;

export interface MediaStreamAudioTrackSettingMeta {
  code: string;
  controlType: 'num' | 'select';
  selectOptions: {
    code: string;
    value: string | boolean;
    name: string;
  }[];
  numberOptions: {
    min?: number;
    max?: number;
    precision?: number;
  };
  name: string;
}

export type MediaStreamAudioTrackSettingForm = FormGroup<{
  value: FormControl<boolean | number | string | null>;
  meta: FormControl<MediaStreamAudioTrackSettingMeta | null>;
}>

export function createMediaStreamAudioTrackForm() {
  return new FormGroup({
    deviceId: new FormControl<string | null>(null),
    settings: new FormArray<MediaStreamAudioTrackSettingForm>([]),
  });
}

export function applyCapabilitiesAndSettingsToForm({ form, capabilites, settings }: {
  form: MediaStreamAudioTrackForm;
  capabilites: MediaTrackCapabilities;
  settings: MediaTrackSettings,
}): MediaStreamAudioTrackForm {

  form.patchValue({
    deviceId: settings.deviceId || null,
  });

  form.controls.settings.clear();
  Object.entries(capabilites).forEach(([code, capability]: [string, boolean[] | DoubleRange | ULongRange]) => {
    if (!capability) {
      return;
    }
    if (['deviceId', 'groupId'].includes(code)) {
      return;
    }

    let extractedValue = (settings as any)[code];
    extractedValue = (typeof extractedValue === 'boolean' || typeof extractedValue === 'number' || typeof extractedValue === 'string')
      ? extractedValue
      : extractedValue || null;


    const formEntry: MediaStreamAudioTrackSettingForm = new FormGroup({
      value: new FormControl<boolean | number | string | null>(extractedValue),
      meta: new FormControl({
        code: code,
        controlType: extractSettingControlType({ capability }),
        name: capabilityNameMapping[code] || code,
        numberOptions: extractNumberOptions({ capability, value: extractedValue, capabilityCode: code }),
        selectOptions: extractSelectOptions({ capability }),
      }),
    });

    if (Array.isArray(capability)) {
      disableControlBoolean({
        capability: capability,
        control: formEntry,
      });
    } else if ('max' in capability || 'min' in capability) {
      disableControlNumber({
        capability: capability,
        control: formEntry,
      });
    }

    //DEBUG
    console.log('Add control: ', formEntry.value);

    form.controls.settings.push(formEntry);
  });

  return form;
}

export function mediaStreamAudioTrackFormToMediaTrackConstraints({ form }: {
  form: MediaStreamAudioTrackForm
}): MediaTrackConstraints {
  const result: MediaTrackConstraints = {};
  const formValue = form.value;

  result.deviceId = formValue.deviceId
    ? {
      exact: formValue.deviceId,
    }
    : undefined;

  formValue.settings?.forEach((settingValue) => {
    if (settingValue.meta?.code) {
      if (settingValue) {
        (result as any)[settingValue.meta.code] = {
          ideal: settingValue.value,
        };
      }
    }
  });

  return result;
}

function extractSettingControlType({ capability }: {
  capability: unknown
}): MediaStreamAudioTrackSettingMeta['controlType'] {
  if (Array.isArray(capability)) {
    return 'select';
  }
  return 'num';
}

function disableControlBoolean({ capability, control }: { capability?: boolean[], control: AbstractControl }) {
  // That is
  // Disable if no capability or capability has one available value (so cannot edit)
  if (!capability || capability.length === 1) {
    control.disable();
  } else {
    control.enable();
  }
  return control;
}

function disableControlNumber({ capability, control }: {
  capability?: DoubleRange | ULongRange,
  control: AbstractControl
}) {
  if (!capability || capability.min === capability.max) {
    control.disable();
  } else {
    control.enable();
  }
}

function extractSelectOptions({ capability }: {
  capability: unknown
}): MediaStreamAudioTrackSettingMeta['selectOptions'] {
  if (Array.isArray(capability)) {
    return capability
      .map((entry) => {
        return {
          value: entry,
          code: String(entry),
          name: capabilityOptionMapping[String(entry)] || String(entry),
        };
      });
  }
  return [];
}

function extractNumberOptions({ capability, value, capabilityCode }: {
  capability: any;
  value?: number;
  capabilityCode?: string;
}): MediaStreamAudioTrackSettingMeta['numberOptions'] {
  if (capability && !Array.isArray(capability)) {
    const forceNumberOptions = capabilityCode
      ? capabilityNumberOption[capabilityCode]
      : null;
    const max = capability.max || forceNumberOptions?.max || 0;
    const min = capability.min || forceNumberOptions?.min || 0;
    const range = max - min;
    const precision = Math.max(precisionOfNumber(max), precisionOfNumber(min), precisionOfNumber(value || 0)) || forceNumberOptions?.precision || 0;

    return {
      min,
      max,
      precision,
    };
  }
  return {};
}

function precisionOfNumber(a: number) {
  if (!isFinite(a)) {
    return 0;
  }
  let e = 1;
  let p = 0;
  while ((Math.round(a * e) / e) !== a) {
    e *= 10;
    p++;
  }
  return p;
}
