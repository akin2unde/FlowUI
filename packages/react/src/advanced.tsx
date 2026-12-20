import {
  watchAnchoredOverlay,
  calendarMonth,
  calendarMonthOptions,
  calendarYearOptions,
  moveCalendarMonth,
  type CalendarView,
  createNotificationTimer,
  notificationDuration,
  type NotificationAction,
} from "@akin2unde/flowui-core";
import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ButtonHTMLAttributes,
  type Ref,
  type PropsWithChildren,
  type ReactElement,
  type ReactNode,
} from "react";
import type {
  AutocompleteProps as CoreAutocompleteProps,
  BreadcrumbItem,
  BreadcrumbProps as CoreBreadcrumbProps,
  CarouselProps as CoreCarouselProps,
  DateTimeProps as CoreDateTimeProps,
  DropdownModel,
  FileUploadProps as CoreFileUploadProps,
  ListboxProps as CoreListboxProps,
  NotificationProps as CoreNotificationProps,
  PopoverProps as CorePopoverProps,
  RatingProps as CoreRatingProps,
  TimelineItem,
  TimelineProps as CoreTimelineProps,
} from "@akin2unde/flowui-core";
import { useDismissableLayer, useFlowProps } from "./helpers";
import { Icon } from "./primitives";

export interface DateTimeProps extends CoreDateTimeProps {
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
}

const dateKey = (date: Date) =>
  `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const calendarDays = (month: Date) => {
  const first = calendarMonth(month.getFullYear(), month.getMonth());
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
};

export function DateTime({
  value,
  mode = "datetime",
  name,
  min,
  max,
  disabled,
  showDayBoundaryButtons = true,
  onChange,
  onValueChange,
  ...props
}: DateTimeProps) {
  const flow = useFlowProps("fui-date-time", props);
  const { backgroundColor, ...wrapperStyle } = flow.style;
  const fieldStyle = { backgroundColor } satisfies CSSProperties;
  const selectedDate = mode === "time" ? "" : (value?.split("T")[0] ?? "");
  const selectedTime =
    (mode === "time" ? value : value?.split("T")[1]) || "00:00";
  const parsed = selectedDate ? new Date(`${selectedDate}T12:00`) : new Date();
  const [open, setOpen] = useState<"date" | "time" | null>(null);
  const [draftTime, setDraftTime] = useState("00:00");
  const root = useRef<HTMLDivElement>(null);
  const dateField = useRef<HTMLDivElement>(null);
  const datePanel = useRef<HTMLDivElement>(null);
  useDismissableLayer(root, open !== null, () => setOpen(null));
  const [month, setMonth] = useState(
    calendarMonth(parsed.getFullYear(), parsed.getMonth()),
  );
  const [calendarView, setCalendarView] = useState<CalendarView>("days");
  const emitValue = (next: string) => {
    onChange?.(next);
    onValueChange?.(next);
  };
  const dateDisabled = (key: string) =>
    Boolean(
      (min && key < min.split("T")[0]) || (max && key > max.split("T")[0]),
    );
  const selectDate = (key: string) => {
    if (dateDisabled(key)) return;
    emitValue(mode === "date" ? key : `${key}T${selectedTime}`);
    setOpen(null);
  };
  const timeValue = (time: string) =>
    mode === "time" ? time : `${selectedDate || dateKey(new Date())}T${time}`;
  const withinLimits = (next: string) =>
    (!min || next >= min) && (!max || next <= max);
  const updateTime = (time: string) => {
    const next = timeValue(time);
    if (withinLimits(next)) emitValue(next);
  };
  const footer = (
    <div className="fui-date-time-actions fui-picker-footer">
      {mode !== "time" && (
        <button
          type="button"
          title="Today"
          aria-label="Today"
          disabled={disabled || dateDisabled(dateKey(new Date()))}
          onClick={() => selectDate(dateKey(new Date()))}
        >
          <Icon icon="fa-solid fa-calendar-day" />
        </button>
      )}
      {mode !== "date" && showDayBoundaryButtons && (
        <>
          <button
            type="button"
            title="Start of day"
            aria-label="Start of day"
            disabled={disabled || !withinLimits(timeValue("00:00"))}
            onClick={() => {
              setDraftTime("00:00");
              updateTime("00:00");
            }}
          >
            <Icon icon="fa-solid fa-sun" />
          </button>
          <button
            type="button"
            title="End of day"
            aria-label="End of day"
            disabled={disabled || !withinLimits(timeValue("23:59"))}
            onClick={() => {
              setDraftTime("23:59");
              updateTime("23:59");
            }}
          >
            <Icon icon="fa-solid fa-moon" />
          </button>
        </>
      )}
    </div>
  );
  const active =
    disabled ||
    (mode === "date" && open === "time") ||
    (mode === "time" && open === "date")
      ? null
      : open;
  useEffect(() => {
    if (active && dateField.current && datePanel.current)
      return watchAnchoredOverlay(dateField.current, datePanel.current);
  }, [active, calendarView, month]);
  return (
    <div {...flow} ref={root} style={wrapperStyle} data-mode={mode}>
      <input
        type="hidden"
        name={name}
        value={value ?? ""}
        disabled={disabled}
      />
      <div
        className="fui-date-time-field"
        ref={dateField}
        data-trigger-chevron
        style={fieldStyle}
      >
        {mode !== "time" && (
          <button
            className="fui-date-display"
            type="button"
            disabled={disabled}
            aria-label="Choose date"
            aria-expanded={active === "date"}
            onClick={() => {
              setCalendarView("days");
              setMonth(calendarMonth(parsed.getFullYear(), parsed.getMonth()));
              setOpen(active === "date" ? null : "date");
            }}
          >
            <Icon icon="fa-regular fa-calendar" />
            <span>{selectedDate || "Select date"}</span>
            <Icon
              className="fui-date-trigger-chevron"
              icon={`fa-solid fa-chevron-${active === "date" ? "up" : "down"}`}
            />
          </button>
        )}
        {mode !== "date" && (
          <button
            className="fui-date-display"
            type="button"
            disabled={disabled}
            aria-label="Choose time"
            aria-expanded={active === "time"}
            onClick={() => {
              setDraftTime(selectedTime.slice(0, 5));
              setOpen(active === "time" ? null : "time");
            }}
          >
            <Icon icon="fa-regular fa-clock" />
            <span>
              {mode === "time" && !value
                ? "Select time"
                : selectedTime.slice(0, 5)}
            </span>
            <Icon
              className="fui-date-trigger-chevron"
              icon={`fa-solid fa-chevron-${active === "time" ? "up" : "down"}`}
            />
          </button>
        )}
      </div>
      {active === "time" && (
        <div
          className="fui-calendar fui-time-panel fui-date-overlay"
          ref={datePanel}
          popover="manual"
          role="dialog"
          aria-label="Choose time"
        >
          <div className="fui-time-fields">
            <label>
              Hour
              <span className="fui-time-select">
                <select
                  value={draftTime.slice(0, 2)}
                  onChange={(event) =>
                    setDraftTime(`${event.target.value}:${draftTime.slice(3)}`)
                  }
                >
                  {Array.from({ length: 24 }, (_, i) =>
                    String(i).padStart(2, "0"),
                  ).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </span>
            </label>
            <label>
              Minute
              <span className="fui-time-select">
                <select
                  value={draftTime.slice(3)}
                  onChange={(event) =>
                    setDraftTime(
                      `${draftTime.slice(0, 2)}:${event.target.value}`,
                    )
                  }
                >
                  {Array.from({ length: 60 }, (_, i) =>
                    String(i).padStart(2, "0"),
                  ).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </span>
            </label>
            <button
              type="button"
              disabled={!withinLimits(timeValue(draftTime))}
              onClick={() => {
                updateTime(draftTime);
                setOpen(null);
              }}
            >
              Done
            </button>
          </div>
          {(mode === "datetime" || showDayBoundaryButtons) && footer}
        </div>
      )}
      {active === "date" && (
        <div
          className="fui-calendar fui-date-overlay"
          ref={datePanel}
          popover="manual"
          role="dialog"
          aria-label="Choose date"
        >
          <div className="fui-calendar-header">
            <button
              type="button"
              aria-label={
                calendarView === "days"
                  ? "Previous month"
                  : calendarView === "months"
                    ? "Previous year"
                    : "Previous years"
              }
              onClick={() =>
                setMonth(moveCalendarMonth(month, calendarView, -1))
              }
            >
              <Icon icon="fa-solid fa-chevron-left" />
            </button>
            <div className="fui-calendar-caption">
              <button
                type="button"
                aria-label="Choose month"
                aria-pressed={calendarView === "months"}
                onClick={() =>
                  setCalendarView(calendarView === "months" ? "days" : "months")
                }
              >
                {month.toLocaleDateString(undefined, { month: "long" })}{" "}
                <Icon icon="fa-solid fa-chevron-down" />
              </button>
              <button
                type="button"
                aria-label="Choose year"
                aria-pressed={calendarView === "years"}
                onClick={() =>
                  setCalendarView(calendarView === "years" ? "days" : "years")
                }
              >
                {month.getFullYear()} <Icon icon="fa-solid fa-chevron-down" />
              </button>
            </div>
            <button
              type="button"
              aria-label={
                calendarView === "days"
                  ? "Next month"
                  : calendarView === "months"
                    ? "Next year"
                    : "Next years"
              }
              onClick={() =>
                setMonth(moveCalendarMonth(month, calendarView, 1))
              }
            >
              <Icon icon="fa-solid fa-chevron-right" />
            </button>
          </div>
          {calendarView === "months" ? (
            <div className="fui-calendar-options">
              {calendarMonthOptions(month.getFullYear()).map(
                ({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={value === month.getMonth()}
                    onClick={() => {
                      setMonth(calendarMonth(month.getFullYear(), value));
                      setCalendarView("days");
                    }}
                  >
                    {label}
                  </button>
                ),
              )}
            </div>
          ) : calendarView === "years" ? (
            <div className="fui-calendar-options">
              {calendarYearOptions(month.getFullYear()).map((year) => (
                <button
                  key={year}
                  type="button"
                  aria-pressed={year === month.getFullYear()}
                  onClick={() => {
                    setMonth(calendarMonth(year, month.getMonth()));
                    setCalendarView("days");
                  }}
                >
                  {year}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="fui-calendar-grid fui-calendar-weekdays">
                {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>
              <div className="fui-calendar-grid">
                {calendarDays(month).map((day) => {
                  const key = dateKey(day);
                  return (
                    <button
                      key={key}
                      type="button"
                      data-outside={day.getMonth() !== month.getMonth()}
                      data-selected={key === selectedDate}
                      data-today={key === dateKey(new Date())}
                      disabled={
                        day.getFullYear() < 1 ||
                        day.getFullYear() > 9999 ||
                        dateDisabled(key)
                      }
                      onClick={() => selectDate(key)}
                    >
                      {day.getDate()}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {footer}
        </div>
      )}
    </div>
  );
}

export interface AutocompleteProps extends CoreAutocompleteProps {
  onChange?: (option: DropdownModel) => void;
  onValueChange?: (value: DropdownModel["value"]) => void;
}

export function Autocomplete({
  options,
  value,
  placeholder,
  minCharacters = 1,
  disabled,
  onChange,
  onValueChange,
  ...props
}: AutocompleteProps) {
  const selected = options.find((option) => option.value === value);
  const [query, setQuery] = useState(selected ? String(selected.display) : "");
  const [open, setOpen] = useState(false);
  const [browseAll, setBrowseAll] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useDismissableLayer(root, open, () => setOpen(false));
  const flow = useFlowProps("fui-autocomplete", props);
  const matches = options.filter(
    (option) =>
      browseAll ||
      String(option.display).toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => {
    if (selected) setQuery(String(selected.display));
  }, [selected?.value]);

  return (
    <div {...flow} ref={root}>
      <div className="fui-autocomplete-field">
        <input
          className="fui-control"
          value={query}
          placeholder={placeholder}
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setBrowseAll(false);
            setOpen(true);
          }}
        />
        <button
          type="button"
          disabled={disabled}
          aria-label="Toggle suggestions"
          aria-expanded={open}
          onClick={() => {
            setBrowseAll(!open);
            setOpen(!open);
          }}
        >
          <Icon icon={`fa-solid fa-chevron-${open ? "up" : "down"}`} />
        </button>
      </div>
      {open && (browseAll || query.length >= minCharacters) && (
        <div className="fui-autocomplete-menu" role="listbox">
          {matches.length ? (
            matches.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  setQuery(String(option.display));
                  setOpen(false);
                  onChange?.(option);
                  onValueChange?.(option.value);
                }}
              >
                {option.display}
              </button>
            ))
          ) : (
            <span className="fui-empty">No matches</span>
          )}
        </div>
      )}
    </div>
  );
}

export interface RatingProps extends CoreRatingProps {
  onChange?: (value: number) => void;
  onValueChange?: (value: number) => void;
}

export function Rating({
  value = 0,
  maximum = 5,
  precision = 1,
  readOnly,
  disabled,
  onChange,
  onValueChange,
  ...props
}: RatingProps) {
  const flow = useFlowProps("fui-rating", props);
  const points = Array.from(
    { length: maximum / precision },
    (_, index) => (index + 1) * precision,
  );

  return (
    <div {...flow} role="radiogroup" aria-label="Rating">
      {points.map((point) => (
        <button
          key={point}
          className={point <= value ? "fui-rating-active" : ""}
          type="button"
          role="radio"
          aria-checked={point === value}
          aria-label={`${point} out of ${maximum}`}
          disabled={disabled || readOnly}
          onClick={() => {
            onChange?.(point);
            onValueChange?.(point);
          }}
        >
          <Icon icon="fa-solid fa-star" />
        </button>
      ))}
    </div>
  );
}

export interface ListboxProps extends CoreListboxProps {
  values?: Array<string | number>;
  renderOption?: (option: DropdownModel, selected: boolean) => ReactNode;
  onChange?: (option: DropdownModel) => void;
  onValuesChange?: (options: DropdownModel[]) => void;
}

export function Listbox({
  options,
  value,
  values = [],
  multiple,
  disabled,
  renderOption,
  onChange,
  onValuesChange,
  ...props
}: ListboxProps) {
  const flow = useFlowProps("fui-listbox", props);
  const selectedValues = multiple ? values : value === undefined ? [] : [value];

  const select = (option: DropdownModel) => {
    if (!multiple) return onChange?.(option);
    const next = selectedValues.includes(option.value)
      ? selectedValues.filter((item) => item !== option.value)
      : [...selectedValues, option.value];
    onValuesChange?.(options.filter((item) => next.includes(item.value)));
  };

  return (
    <div {...flow} role="listbox" aria-multiselectable={multiple}>
      {options.map((option) => {
        const selectedOption = selectedValues.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={selectedOption}
            disabled={disabled}
            onClick={() => select(option)}
          >
            {renderOption?.(option, selectedOption) ?? option.display}
          </button>
        );
      })}
    </div>
  );
}

export interface TimelineProps extends CoreTimelineProps {
  renderItem?: (item: TimelineItem) => ReactNode;
}

export function Timeline({
  items,
  orientation = "vertical",
  renderItem,
  ...props
}: TimelineProps) {
  const flow = useFlowProps("fui-timeline", props);
  return (
    <ol {...flow} data-orientation={orientation}>
      {items.map((item) => (
        <li key={item.id} className="fui-timeline-item">
          <span className="fui-timeline-marker">
            {item.image ? (
              <img src={item.image} alt="" />
            ) : (
              <Icon icon={item.icon ?? "fa-solid fa-circle"} />
            )}
          </span>
          <div className="fui-timeline-content">
            {renderItem?.(item) ?? (
              <>
                <strong>{item.title}</strong>
                {item.description && <p>{item.description}</p>}
                {item.date && <time>{item.date}</time>}
              </>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface PopoverProps extends PropsWithChildren<CorePopoverProps> {
  trigger: ReactElement;
  viewportWidth?: number;
  closeOnEscape?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({
  trigger,
  children,
  open,
  placement = "bottom",
  closeOnOutsideClick = true,
  closeOnEscape = true,
  viewportWidth,
  onOpenChange,
  ...props
}: PopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const shown = open ?? internalOpen;
  const root = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (shown && viewportWidth !== undefined && root.current && panel.current) {
      const stop = watchAnchoredOverlay(
        root.current,
        panel.current,
        viewportWidth,
      );
      panel.current
        .querySelector<HTMLElement>("[data-fui-popover-focus]")
        ?.focus();
      return stop;
    }
  }, [shown, viewportWidth]);
  const flow = useFlowProps("fui-popover", props);
  const change = useRef((next: boolean) => {});
  change.current = (next) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  useEffect(() => {
    if (!shown) return;
    const outside = (event: MouseEvent) => {
      if (closeOnOutsideClick && !root.current?.contains(event.target as Node))
        change.current(false);
    };
    const keyboard = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        change.current(false);
        root.current?.querySelector<HTMLElement>("button,[tabindex]")?.focus();
      }
    };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", keyboard);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", keyboard);
    };
  }, [shown, closeOnOutsideClick, closeOnEscape]);
  return (
    <span {...flow} ref={root} data-placement={placement}>
      {cloneElement(trigger, {
        onClick: (event: ReactMouseEvent<HTMLElement>) => {
          (
            trigger.props as {
              onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
            }
          ).onClick?.(event);
          if (!event.defaultPrevented) change.current(!shown);
        },
        "aria-expanded":
          shown ||
          Boolean(
            (trigger.props as { "aria-expanded"?: boolean })["aria-expanded"],
          ),
      } as Record<string, unknown>)}
      {shown && (
        <div
          ref={panel}
          popover={viewportWidth !== undefined ? "manual" : undefined}
          className={
            viewportWidth !== undefined
              ? "fui-popover-content fui-popover-viewport"
              : "fui-popover-content"
          }
        >
          {children}
        </div>
      )}
    </span>
  );
}

export interface FilePreview {
  file: File;
  url?: string;
}
export interface FileUploadProps extends CoreFileUploadProps {
  onChange?: (files: File[]) => void;
  onValueChange?: (files: File[]) => void;
}

export function FileUpload({
  accept,
  multiple,
  preview = true,
  maxSize,
  disabled,
  onChange,
  onValueChange,
  ...props
}: FileUploadProps) {
  const [files, setFiles] = useState<FilePreview[]>([]);
  const flow = useFlowProps("fui-file-upload", props);

  useEffect(
    () => () =>
      files.forEach((item) => item.url && URL.revokeObjectURL(item.url)),
    [files],
  );

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const accepted = Array.from(event.target.files ?? []).filter(
      (file) => !maxSize || file.size <= maxSize,
    );
    setFiles(
      accepted.map((file) => ({
        file,
        url:
          preview && file.type.startsWith("image/")
            ? URL.createObjectURL(file)
            : undefined,
      })),
    );
    onChange?.(accepted);
    onValueChange?.(accepted);
  };

  return (
    <div {...flow}>
      <label className="fui-file-drop">
        <Icon icon="fa-solid fa-cloud-arrow-up" />
        <span>Choose file{multiple ? "s" : ""}</span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={choose}
        />
      </label>
      {preview && files.length > 0 && (
        <div className="fui-file-previews">
          {files.map(({ file, url }) => (
            <div key={`${file.name}-${file.lastModified}`}>
              {url ? (
                <img src={url} alt={file.name} />
              ) : (
                <Icon icon="fa-solid fa-file" />
              )}
              <span>{file.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export interface CarouselProps extends PropsWithChildren<CoreCarouselProps> {
  onChange?: (index: number) => void;
}

export function Carousel({
  children,
  activeIndex,
  loop = true,
  showIndicators = true,
  showControls = true,
  onChange,
  ...props
}: CarouselProps) {
  const slides = Children.toArray(children);
  const [internalIndex, setInternalIndex] = useState(0);
  const index = activeIndex ?? internalIndex;
  const flow = useFlowProps("fui-carousel", props);
  const select = (next: number) => {
    const resolved = loop
      ? (next + slides.length) % slides.length
      : Math.max(0, Math.min(next, slides.length - 1));
    if (activeIndex === undefined) setInternalIndex(resolved);
    onChange?.(resolved);
  };

  return (
    <div {...flow}>
      <div className="fui-carousel-slide">{slides[index]}</div>
      {showControls && slides.length > 1 && (
        <>
          <button
            className="fui-carousel-prev"
            type="button"
            onClick={() => select(index - 1)}
            aria-label="Previous slide"
          >
            <Icon icon="fa-solid fa-chevron-left" />
          </button>
          <button
            className="fui-carousel-next"
            type="button"
            onClick={() => select(index + 1)}
            aria-label="Next slide"
          >
            <Icon icon="fa-solid fa-chevron-right" />
          </button>
        </>
      )}
      {showIndicators && (
        <div className="fui-carousel-indicators">
          {slides.map((_, itemIndex) => (
            <button
              key={itemIndex}
              type="button"
              aria-label={`Slide ${itemIndex + 1}`}
              aria-current={itemIndex === index}
              onClick={() => select(itemIndex)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export interface BreadcrumbProps extends CoreBreadcrumbProps {
  renderItem?: (item: BreadcrumbItem) => ReactNode;
  onSelect?: (item: BreadcrumbItem) => void;
}

export function Breadcrumb({
  items,
  separator,
  separatorIcon,
  renderItem,
  onSelect,
  ...props
}: BreadcrumbProps) {
  const flow = useFlowProps("fui-breadcrumb", props);
  return (
    <nav {...flow} aria-label="Breadcrumb">
      <ol>
        {items.map((item, index) => {
          const current = index === items.length - 1;
          const content = renderItem?.(item) ?? (
            <>
              {item.image && <img src={item.image} alt="" />}
              {item.icon && <Icon icon={item.icon} />}
              {item.text && <span>{item.text}</span>}
            </>
          );
          return (
            <li key={item.id}>
              {index > 0 && (
                <span aria-hidden="true">
                  {separator ??
                    (separatorIcon ? <Icon icon={separatorIcon} /> : ">")}
                </span>
              )}
              {current || item.disabled ? (
                <span aria-current={current ? "page" : undefined}>
                  {content}
                </span>
              ) : item.href ? (
                <a href={item.href} onClick={() => onSelect?.(item)}>
                  {content}
                </a>
              ) : onSelect ? (
                <button type="button" onClick={() => onSelect(item)}>
                  {content}
                </button>
              ) : (
                <span>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export interface NotificationProps extends PropsWithChildren<CoreNotificationProps> {
  title?: string;
  details?: ReactNode;
  accept?: NotificationAction;
  cancel?: NotificationAction;
  onClose?: () => void;
}

export function Notification({
  children,
  title,
  details,
  accept,
  cancel,
  open = true,
  type = "info",
  horizontal = "right",
  vertical = "top",
  duration,
  defaultDuration,
  dismissible = true,
  onClose,
  ...props
}: NotificationProps) {
  const flow = useFlowProps("fui-notification", props);
  const [closed, setClosed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const busy = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const timer = useRef<ReturnType<typeof createNotificationTimer> | null>(null);
  const decision = type === "decision";
  const lifetime = notificationDuration(type, duration, defaultDuration);

  function close() {
    timer.current?.dispose();
    setClosed(true);
    onCloseRef.current?.();
  }

  useEffect(() => {
    setClosed(false);
    setHovered(false);
    setFocused(false);
    setExpanded(false);
    setError("");
    if (!open) return;
    const current = createNotificationTimer(lifetime, close);
    timer.current = current;
    current.resume();
    return () => {
      current.dispose();
      timer.current = null;
    };
  }, [open, lifetime, type]);

  useEffect(() => {
    if (hovered || focused || expanded) timer.current?.pause();
    else timer.current?.resume();
  }, [hovered, focused, expanded]);

  async function choose(action: NotificationAction) {
    if (busy.current) return;
    const current = timer.current;
    busy.current = true;
    setPending(true);
    setError("");
    try {
      await action.onClick();
      if (timer.current === current) close();
    } catch {
      if (timer.current === current)
        setError("The action could not be completed. Please try again.");
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (!open || closed) return null;
  const icons = {
    success: "fa-circle-check",
    error: "fa-circle-xmark",
    warning: "fa-triangle-exclamation",
    info: "fa-circle-info",
    decision: "fa-circle-question",
  };
  return (
    <aside
      {...flow}
      data-type={type}
      data-horizontal={horizontal}
      data-vertical={vertical}
      role={decision ? "group" : type === "error" ? "alert" : "status"}
      aria-label={decision ? title : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <Icon
        className="fui-notification-icon"
        icon={`fa-solid ${icons[type]}`}
      />
      <div className="fui-notification-body">
        {title && <strong>{title}</strong>}
        {children}
        {details != null && (
          <>
            <button
              type="button"
              className="fui-notification-details-toggle"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Hide details" : "View details"}
            </button>
            {expanded && (
              <div className="fui-notification-details">{details}</div>
            )}
          </>
        )}
        {decision && (
          <>
            {error && (
              <p role="alert" className="fui-notification-error">
                {error}
              </p>
            )}
            <div className="fui-notification-actions" aria-busy={pending}>
              {cancel && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void choose(cancel)}
                >
                  {cancel.label}
                </button>
              )}
              {accept && (
                <button
                  type="button"
                  data-primary=""
                  disabled={pending}
                  onClick={() => void choose(accept)}
                >
                  {accept.label}
                </button>
              )}
            </div>
          </>
        )}
      </div>
      {!decision && dismissible && (
        <button
          type="button"
          className="fui-notification-close"
          aria-label="Close notification"
          onClick={close}
        >
          <Icon icon="fa-solid fa-xmark" />
        </button>
      )}
    </aside>
  );
}
