import { CommonModule } from "@angular/common";
import {
  Component,
  inject,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  Output,
  TemplateRef,
} from "@angular/core";
import type { DropdownModel, SelectOption } from "@akin2unde/flowui-core";
import { sanitizeInputValue, numericInputError } from "@akin2unde/flowui-core";
import { FlowComponentBase } from "./base";
import { FlowIconComponent } from "./primitives";

@Component({
  selector: "fui-copy-value",
  standalone: true,
  imports: [FlowIconComponent],
  template: `<button
    type="button"
    class="fui-copy-button"
    [disabled]="value === ''"
    [title]="feedback || 'Copy'"
    [attr.aria-label]="feedback || 'Copy'"
    (click)="copy()"
  >
    <fui-icon
      [icon]="
        feedback === 'Copied' ? 'fa-solid fa-check' : 'fa-regular fa-copy'
      "
    />
    <span class="fui-copy-feedback" aria-live="polite">{{ feedback }}</span>
  </button>`,
})
class FlowCopyValueComponent {
  @Input() value: string | number = "";
  feedback = "";

  ngOnChanges() {
    this.feedback = "";
  }

  async copy() {
    try {
      await navigator.clipboard.writeText(String(this.value));
      this.feedback = "Copied";
    } catch {
      this.feedback = "Copy unavailable";
    }
  }
}

@Component({
  selector: "fui-input",
  host: { "[attr.id]": "null" },
  standalone: true,
  imports: [CommonModule, FlowCopyValueComponent],
  template: `
    <span
      *ngIf="showCopy && type !== 'password' && inputMode !== 'money'"
      class="fui-copy-field"
    >
      <ng-container *ngTemplateOutlet="control" />
      <fui-copy-value [value]="value ?? ''" />
    </span>
    <span
      *ngIf="inputMode === 'money'"
      [class]="view().className"
      [ngStyle]="view().style"
    >
      <span class="fui-money-symbol">{{ currencySymbol }}</span>
      <ng-container *ngTemplateOutlet="control" />
      <fui-copy-value *ngIf="showCopy" [value]="value ?? ''" />
    </span>
    <ng-container
      *ngIf="inputMode !== 'money' && (!showCopy || type === 'password')"
      [ngTemplateOutlet]="control"
    />
    <ng-template #control
      ><input
        [attr.min]="min"
        [attr.max]="max"
        [attr.step]="step"
        [attr.minlength]="minLength"
        [attr.maxlength]="maxLength"
        [attr.pattern]="pattern"
        [spellcheck]="spellCheck"
        [attr.aria-label]="ariaLabel"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-describedby]="ariaDescribedBy"
        [attr.id]="id"
        [attr.autocomplete]="autoComplete"
        [class]="inputMode === 'money' ? 'fui-control' : view().className"
        [ngStyle]="inputMode === 'money' ? null : view().style"
        [type]="inputMode === 'text' ? type : 'text'"
        [attr.inputmode]="nativeInputMode"
        [value]="value ?? ''"
        [name]="name ?? ''"
        [placeholder]="placeholder ?? ''"
        [disabled]="disabled"
        [readOnly]="readOnly"
        [required]="required"
        [autofocus]="autoFocus"
        [tabIndex]="tabIndex"
        (input)="handleInput($any($event.target).value)"
    /></ng-template>
  `,
})
export class FlowInputComponent extends FlowComponentBase {
  @Input() showCopy = false;
  @Input() min?: string | number;
  @Input() max?: string | number;
  @Input() step?: string | number;
  @Input() minLength?: number;
  @Input() maxLength?: number;
  @Input() pattern?: string;
  @Input() spellCheck = false;
  @Input() ariaLabel?: string;
  @Input() ariaLabelledBy?: string;
  @Input() ariaDescribedBy?: string;

  @Input() type:
    | "text"
    | "email"
    | "password"
    | "number"
    | "search"
    | "tel"
    | "url"
    | "date"
    | "time" = "text";

  @Input() value?: string | number;
  @Input() inputMode: "text" | "integer" | "decimal" | "money" | "alphabet" =
    "text";
  @Input() currencySymbol = "₦";
  @Input() name?: string;
  @Input() autoComplete?: string;
  @Input() placeholder?: string;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() autoFocus = false;
  @Input() tabIndex = 0;

  @Output() valueChange = new EventEmitter<string>();

  get nativeInputMode(): string | null {
    if (this.inputMode === "integer") return "numeric";
    if (this.inputMode === "decimal" || this.inputMode === "money")
      return "decimal";
    return null;
  }

  handleInput(value: string): void {
    const next = sanitizeInputValue(value, this.inputMode);
    const numeric =
      this.type === "number" ||
      ["integer", "decimal", "money"].includes(this.inputMode);
    (this.nativeElement as HTMLInputElement).setCustomValidity(
      numeric
        ? (numericInputError(next, this.min, this.max, this.step) ?? "")
        : "",
    );
    this.valueChange.emit(next);
  }

  view = () =>
    this.resolved(
      this.inputMode === "money" ? "fui-money-input" : "fui-control",
    );
}

@Component({
  selector: "fui-password-input",
  host: { "[attr.id]": "null" },
  standalone: true,
  imports: [CommonModule, FlowIconComponent],
  template: `
    <div [class]="view().className" [ngStyle]="view().style">
      <input
        [attr.min]="min"
        [attr.max]="max"
        [attr.step]="step"
        [attr.minlength]="minLength"
        [attr.maxlength]="maxLength"
        [attr.pattern]="pattern"
        [spellcheck]="spellCheck"
        [attr.aria-label]="ariaLabel"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-describedby]="ariaDescribedBy"
        class="fui-control fui-password-control"
        [attr.id]="id"
        [attr.autocomplete]="autoComplete"
        [type]="isVisible ? 'text' : 'password'"
        [value]="value"
        [name]="name ?? ''"
        [placeholder]="placeholder ?? ''"
        [disabled]="disabled"
        [readOnly]="readOnly"
        [required]="required"
        (input)="valueChange.emit($any($event.target).value)"
      />

      <button
        *ngIf="showToggle"
        class="fui-password-toggle"
        type="button"
        [disabled]="disabled"
        [attr.aria-label]="isVisible ? 'Hide password' : 'Show password'"
        (click)="toggleVisibility()"
      >
        <fui-icon [icon]="'fa-solid fa-eye' + (isVisible ? '-slash' : '')" />
      </button>
    </div>
  `,
})
export class FlowPasswordInputComponent extends FlowComponentBase {
  @Input() min?: string | number;
  @Input() max?: string | number;
  @Input() step?: string | number;
  @Input() minLength?: number;
  @Input() maxLength?: number;
  @Input() pattern?: string;
  @Input() spellCheck = false;
  @Input() ariaLabel?: string;
  @Input() ariaLabelledBy?: string;
  @Input() ariaDescribedBy?: string;

  @Input() value = "";
  @Input() name?: string;
  @Input() autoComplete?: string;
  @Input() placeholder?: string;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() showToggle = true;
  @Input() visible?: boolean;

  @Output() valueChange = new EventEmitter<string>();
  @Output() visibleChange = new EventEmitter<boolean>();

  private internalVisible = false;

  get isVisible(): boolean {
    return this.visible ?? this.internalVisible;
  }

  toggleVisibility(): void {
    const next = !this.isVisible;

    if (this.visible === undefined) {
      this.internalVisible = next;
    }

    this.visibleChange.emit(next);
  }

  view = () => this.resolved("fui-password");
}

@Component({
  selector: "fui-textarea",
  standalone: true,
  imports: [CommonModule, FlowCopyValueComponent],
  template: `
    <span *ngIf="showCopy; else control" class="fui-copy-field" data-multiline>
      <ng-container *ngTemplateOutlet="control" />
      <fui-copy-value [value]="value" />
    </span>
    <ng-template #control>
      <textarea
        [attr.min]="min"
        [attr.max]="max"
        [attr.step]="step"
        [attr.minlength]="minLength"
        [attr.maxlength]="maxLength"
        [attr.pattern]="pattern"
        [spellcheck]="spellCheck"
        [attr.aria-label]="ariaLabel"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-describedby]="ariaDescribedBy"
        [class]="view().className"
        [ngStyle]="view().style"
        [value]="value"
        [name]="name ?? ''"
        [placeholder]="placeholder ?? ''"
        [disabled]="disabled"
        [readOnly]="readOnly"
        [required]="required"
        [rows]="rows"
        (input)="valueChange.emit($any($event.target).value)"
      ></textarea>
    </ng-template>
  `,
})
export class FlowTextAreaComponent extends FlowComponentBase {
  @Input() showCopy = false;
  @Input() min?: string | number;
  @Input() max?: string | number;
  @Input() step?: string | number;
  @Input() minLength?: number;
  @Input() maxLength?: number;
  @Input() pattern?: string;
  @Input() spellCheck = false;
  @Input() ariaLabel?: string;
  @Input() ariaLabelledBy?: string;
  @Input() ariaDescribedBy?: string;

  @Input() value = "";
  @Input() name?: string;
  @Input() placeholder?: string;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() rows = 4;

  @Output() valueChange = new EventEmitter<string>();

  view = () => this.resolved("fui-control fui-textarea");
}

@Component({
  selector: "fui-checkbox",
  standalone: true,
  imports: [CommonModule],
  template: `
    <label [class]="view().className" [ngStyle]="view().style">
      <input
        class="fui-check"
        type="checkbox"
        [checked]="checked"
        [name]="name ?? ''"
        [value]="value ?? ''"
        [disabled]="disabled"
        (change)="changeChecked($any($event.target).checked)"
      />
      <span>{{ label }}</span>
    </label>
  `,
})
export class FlowCheckboxComponent extends FlowComponentBase {
  @Input() checked = false;
  @Input() label?: string;
  @Input() name?: string;
  @Input() value?: string;
  @Input() disabled = false;

  @Output() checkedChange = new EventEmitter<boolean>();
  @Output() valueChange = new EventEmitter<boolean>();

  changeChecked(checked: boolean): void {
    this.checkedChange.emit(checked);
    this.valueChange.emit(checked);
  }

  view = () => this.resolved("fui-check-label");
}

@Component({
  selector: "fui-radio",
  standalone: true,
  imports: [CommonModule],
  template: `
    <label [class]="view().className" [ngStyle]="view().style">
      <input
        class="fui-check"
        type="radio"
        [checked]="checked"
        [name]="name"
        [value]="value"
        [disabled]="disabled"
        (change)="selected.emit(value)"
      />
      <span>{{ label }}</span>
    </label>
  `,
})
export class FlowRadioButtonComponent extends FlowComponentBase {
  @Input() checked = false;
  @Input() label?: string;
  @Input() name = "";
  @Input() value = "";
  @Input() disabled = false;

  @Output() selected = new EventEmitter<string>();

  view = () => this.resolved("fui-check-label");
}

@Component({
  selector: "fui-radio-group",
  standalone: true,
  imports: [CommonModule, FlowRadioButtonComponent],
  template: `
    <div [class]="view().className" [ngStyle]="view().style" role="radiogroup">
      <fui-radio
        *ngFor="let option of options"
        [name]="name"
        [value]="option.value"
        [label]="option.label"
        [checked]="value === option.value"
        [disabled]="option.disabled ?? false"
        (selected)="valueChange.emit($event)"
      />
    </div>
  `,
})
export class FlowRadioGroupComponent extends FlowComponentBase {
  @Input({ required: true }) name!: string;
  @Input() value?: string;
  @Input() options: SelectOption[] = [];
  @Input() orientation: "horizontal" | "vertical" = "vertical";

  @Output() valueChange = new EventEmitter<string>();

  view = () =>
    this.resolved(
      this.orientation === "horizontal" ? "fui-h-stack" : "fui-v-stack",
    );
}

@Component({
  selector: "fui-color-picker",
  standalone: true,
  imports: [CommonModule],
  template: `
    <input
      [class]="view().className"
      [ngStyle]="view().style"
      type="color"
      [value]="value"
      [name]="name ?? ''"
      [disabled]="disabled"
      (input)="valueChange.emit($any($event.target).value)"
    />
  `,
})
export class FlowColorPickerComponent extends FlowComponentBase {
  @Input() value = "#2563eb";
  @Input() name?: string;
  @Input() disabled = false;

  @Output() valueChange = new EventEmitter<string>();

  view = () => this.resolved("fui-color");
}

@Component({
  selector: "fui-dropdown",
  standalone: true,
  host: { "[attr.id]": "null", "(keydown)": "handleKeydown($event)" },
  imports: [CommonModule, FlowIconComponent],
  template: `
    <div [class]="view().className" [ngStyle]="view().style">
      <select
        *ngIf="name || required"
        class="fui-native-validation"
        [attr.name]="name"
        (invalid)="focus()"
        (change)="chooseNative($any($event.target).value)"
        [required]="required"
        [disabled]="disabled"
        [value]="value ?? ''"
        tabindex="-1"
        aria-hidden="true"
      >
        <option value="">{{ placeholder }}</option>
        <option
          *ngFor="let option of options"
          [value]="option.value"
          [disabled]="option.disabled"
        >
          {{ option.display }}
        </option>
      </select>
      <button
        [id]="id"
        [attr.aria-label]="ariaLabel"
        [attr.aria-labelledby]="ariaLabelledBy"
        [attr.aria-describedby]="ariaDescribedBy"
        [attr.aria-required]="required"
        [attr.aria-readonly]="readOnly"
        aria-haspopup="listbox"
        class="fui-select-trigger"
        [attr.data-clearable]="clearable && !!selectedOption"
        type="button"
        [disabled]="disabled"
        [attr.aria-expanded]="open"
        (click)="toggleDropdown()"
      >
        <span [class.fui-select-placeholder]="!selectedOption">
          <ng-container
            *ngIf="selectedOption && valueTemplate; else plainValue"
            [ngTemplateOutlet]="valueTemplate"
            [ngTemplateOutletContext]="{ $implicit: selectedOption }"
          />
          <ng-template #plainValue>
            {{ selectedOption?.display ?? placeholder }}
          </ng-template>
        </span>
        <fui-icon [icon]="'fa-solid fa-chevron-' + (open ? 'up' : 'down')" />
      </button>

      <button
        *ngIf="clearable && !!selectedOption && !readOnly"
        type="button"
        class="fui-select-clear fui-select-clear-single"
        aria-label="Clear selection"
        [disabled]="disabled"
        (click)="clearSelection()"
      >
        <fui-icon icon="fa-solid fa-xmark" />
      </button>
      <div *ngIf="open" class="fui-select-menu">
        <label *ngIf="searchable" class="fui-select-search">
          <fui-icon icon="fa-solid fa-magnifying-glass" />
          <input
            [value]="query"
            [placeholder]="searchPlaceholder"
            (input)="search($any($event.target).value)"
          />
        </label>
        <div class="fui-select-options" role="listbox">
          <ng-container *ngIf="matches.length; else empty">
            <ng-container *ngFor="let group of groups">
              <div *ngIf="grouped" class="fui-select-group">{{ group }}</div>
              <button
                *ngFor="let option of optionsForGroup(group)"
                class="fui-select-option"
                type="button"
                role="option"
                [disabled]="option.disabled"
                [attr.aria-selected]="option.value === value"
                (click)="choose(option)"
              >
                <span>
                  <ng-container
                    *ngIf="optionTemplate; else plainOption"
                    [ngTemplateOutlet]="optionTemplate"
                    [ngTemplateOutletContext]="{
                      $implicit: option,
                      selected: option.value === value,
                    }"
                  />
                  <ng-template #plainOption>{{ option.display }}</ng-template>
                </span>
                <fui-icon
                  *ngIf="option.value === value"
                  icon="fa-solid fa-check"
                />
              </button>
            </ng-container>
          </ng-container>
          <ng-template #empty>
            <div class="fui-select-empty">{{ emptyText }}</div>
          </ng-template>
        </div>
        <button
          *ngIf="hasMore || loading"
          class="fui-select-load-more"
          type="button"
          [disabled]="loading"
          (click)="loadMore.emit()"
        >
          {{ loading ? "Loading…" : loadMoreText }}
        </button>
      </div>
    </div>
  `,
})
export class FlowDropdownComponent extends FlowComponentBase {
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  @Input() name?: string;
  @Input() required = false;
  @Input() readOnly = false;
  @Input() ariaLabel?: string;
  @Input() ariaLabelledBy?: string;
  @Input() ariaDescribedBy?: string;
  @Input() value?: string | number;
  @Input() options: DropdownModel[] = [];
  @Input() placeholder = "Select an option";
  @Input() disabled = false;
  @Input() clearable = false;
  @Input() searchable = false;
  @Input() grouped = false;
  @Input() searchPlaceholder = "Search…";
  @Input() emptyText = "No options found";
  @Input() loading = false;
  @Input() hasMore = false;
  @Input() loadMoreText = "Load more";
  @Input() optionTemplate?: TemplateRef<{
    $implicit: DropdownModel;
    selected: boolean;
  }>;
  @Input() valueTemplate?: TemplateRef<{ $implicit: DropdownModel }>;

  @Output() cleared = new EventEmitter<void>();
  @Output() selected = new EventEmitter<DropdownModel>();
  @Output() valueChange = new EventEmitter<string | number>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() loadMore = new EventEmitter<void>();

  open = false;
  query = "";

  get selectedOption(): DropdownModel | undefined {
    return this.options.find((option) => option.value === this.value);
  }

  get matches(): DropdownModel[] {
    return this.options.filter((option) =>
      String(option.display).toLowerCase().includes(this.query.toLowerCase()),
    );
  }

  get groups(): Array<string | number | undefined> {
    return this.grouped
      ? Array.from(
          new Set(this.matches.map((option) => option.group ?? "Other")),
        )
      : [undefined];
  }

  optionsForGroup(group: string | number | undefined): DropdownModel[] {
    return this.matches.filter(
      (option) => !this.grouped || (option.group ?? "Other") === group,
    );
  }

  search(query: string): void {
    this.query = query;
    this.searchChange.emit(query);
  }

  chooseNative(value: string): void {
    const option = this.options.find((item) => String(item.value) === value);
    if (option) this.choose(option);
  }

  handleKeydown(event: KeyboardEvent): void {
    if (this.disabled || this.readOnly) return;
    if (event.key === "Escape" && this.open) {
      event.preventDefault();
      event.stopPropagation();
      this.open = false;
      this.focus();
    } else if (event.key === "Tab") {
      this.open = false;
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      this.open = true;
      const reverse = event.key === "ArrowUp";
      // Wait for Angular to render the menu, then move real keyboard focus.
      setTimeout(() => {
        if (!this.open) return;
        const items = Array.from(
          this.element.nativeElement.querySelectorAll<HTMLButtonElement>(
            ".fui-select-option:not(:disabled)",
          ),
        );
        if (!items.length) return;
        const current = items.indexOf(
          document.activeElement as HTMLButtonElement,
        );
        const next =
          current < 0
            ? reverse
              ? items.length - 1
              : 0
            : (current + (reverse ? -1 : 1) + items.length) % items.length;
        items[next].focus();
      });
    }
  }

  toggleDropdown(): void {
    if (!this.disabled && !this.readOnly) this.open = !this.open;
  }
  choose(model: DropdownModel): void {
    if (this.disabled || this.readOnly || model.disabled) return;
    this.value = model.value;
    this.valueChange.emit(model.value);
    this.selected.emit(model);
    this.open = false;
    this.query = "";
    this.focus();
  }

  clearSelection(): void {
    if (this.disabled || this.readOnly) return;
    this.value = undefined;
    this.cleared.emit();
  }

  @HostListener("document:keydown.escape")
  closeOnEscape(): void {
    this.open = false;
  }

  @HostListener("document:pointerdown", ["$event"])
  closeOutside(event: PointerEvent): void {
    if (
      this.open &&
      !this.element.nativeElement.contains(event.target as Node)
    ) {
      this.open = false;
    }
  }

  selectValue(value: string): void {
    const model = this.options.find((option) => String(option.value) === value);

    if (model) {
      this.selected.emit(model);
    }
  }

  view = () => this.resolved("fui-select");
}
