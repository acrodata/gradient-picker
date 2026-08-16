import {
  LinearGradientResult,
  parseLinearGradient,
  stringifyLinearGradient,
} from '@acrodata/gradient-parser';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  forwardRef,
  inject,
  Input,
  Output,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  GradientCheckbox,
  GradientFormGroup,
  GradientIconButton,
  GradientInputField,
  GradientUnitInput,
} from './form-controls';
import { GradientStops } from './gradient-stops';
import {
  angleUnits,
  hueInterpolationMethods,
  polarColorSpaces,
  rectangularColorSpaces,
  reverseColorStops,
} from './utils';

@Component({
  selector: 'linear-gradient-picker',
  imports: [
    FormsModule,
    GradientStops,
    GradientInputField,
    GradientFormGroup,
    GradientUnitInput,
    GradientCheckbox,
    GradientIconButton,
  ],
  templateUrl: './linear-gradient-picker.html',
  styleUrl: './linear-gradient-picker.scss',
  host: {
    class: 'linear-gradient-picker',
  },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => LinearGradientPicker),
      multi: true,
    },
  ],
})
export class LinearGradientPicker implements ControlValueAccessor {
  private cdr = inject(ChangeDetectorRef);

  @Input()
  get value() {
    return this._value;
  }
  set value(newVal: string) {
    if (newVal !== this._value) {
      this._value = newVal || 'linear-gradient(transparent, #000000)';
      this.linearGradient = parseLinearGradient(this._value);
      this.cdr.markForCheck();
    }
  }
  private _value = '';

  @Output() valueChange = new EventEmitter<string>();

  @Output() valueChangeComplete = new EventEmitter<string>();

  @Input({ transform: booleanAttribute }) disabled = false;

  linearGradient: LinearGradientResult = {
    repeating: false,
    orientation: { type: 'directional', value: 'bottom' },
    stops: [{ color: 'transparent' }, { color: '#000000' }],
  };

  angleUnits = angleUnits;

  directionOptions = [
    { label: '↑ top', value: 'top' },
    { label: '↗ top right', value: 'top right' },
    { label: '→ right', value: 'right' },
    { label: '↘ bottom right', value: 'bottom right' },
    { label: '↓ bottom', value: 'bottom' },
    { label: '↙ bottom left', value: 'bottom left' },
    { label: '← left', value: 'left' },
    { label: '↖ top left', value: 'top left' },
  ];

  colorSpaceOptgroups = [
    { label: 'Rectangular', options: rectangularColorSpaces },
    { label: 'Polar', options: polarColorSpaces },
  ];

  hueInterpolationMethodOptions = hueInterpolationMethods;

  get isPolarColorSpace() {
    return polarColorSpaces.includes(this.linearGradient.color?.space || '');
  }

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean) {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  onGradientChange() {
    this.onValueChange();
    this.onValueChangeComplete();
  }

  onValueChange() {
    this._value = stringifyLinearGradient(this.linearGradient);
    this.onChange(this._value);
    this.valueChange.emit(this._value);
  }

  onValueChangeComplete() {
    this.valueChangeComplete.emit(this._value);
  }

  reverseStops() {
    this.linearGradient.stops = reverseColorStops(this.linearGradient.stops);
    this.onGradientChange();
  }

  onColorSpaceChange() {
    if (!this.isPolarColorSpace && this.linearGradient.color) {
      this.linearGradient.color.method = undefined;
    }
    this.onGradientChange();
  }

  switchOrientationType() {
    const isAngularOrientation = this.linearGradient.orientation.type === 'angular';
    this.linearGradient.orientation.type = isAngularOrientation ? 'directional' : 'angular';
    this.linearGradient.orientation.value = isAngularOrientation ? 'bottom' : '180deg';
    this.onGradientChange();
  }
}
