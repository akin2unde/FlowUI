import type {
  AlignValue,
  BaseUIProps,
  ComponentSize,
  ComponentVariant,
  ColorValue,
  DisableableProps,
  FlexContainerProps,
  FocusableProps,
  LoadingProps,
  Orientation,
  PaletteColor,
  ReadOnlyProps,
  RequiredProps,
  TypographyProps,
} from "./types";

export interface StackProps extends BaseUIProps, FlexContainerProps {
  as?:
    | "div"
    | "section"
    | "article"
    | "nav"
    | "header"
    | "footer"
    | "main"
    | "aside"
    | "form";
  inline?: boolean;
}
export interface HStackProps extends StackProps {}
export interface VStackProps extends StackProps {}
export interface IconProps extends BaseUIProps, TypographyProps {
  icon: string;
  label?: string;
  spin?: boolean;
}
export interface LabelProps extends BaseUIProps, TypographyProps {
  htmlFor?: string;
  required?: boolean;
}
export interface BadgeProps extends BaseUIProps, TypographyProps {
  color?: PaletteColor;
  variant?: Exclude<ComponentVariant, "link">;
  size?: ComponentSize;
  icon?: string;
  iconPosition?: "left" | "right";
}
export interface ButtonProps
  extends
    BaseUIProps,
    TypographyProps,
    DisableableProps,
    LoadingProps,
    FocusableProps {
  type?: "button" | "submit" | "reset";
  variant?: ComponentVariant;
  color?: PaletteColor;
  size?: ComponentSize;
  icon?: string;
  iconPosition?: "left" | "right" | "center";
  badge?: string | number;
  ariaLabel?: string;
  /** Label for a self-closing button. Children/content take precedence. */
  text?: string;
}
export interface ButtonGroupProps extends BaseUIProps {
  orientation?: Orientation;
  attached?: boolean;
  align?: AlignValue;
  selectable?: boolean;
  value?: string | number;
}
export interface CopyableTextProps {
  showCopy?: boolean;
}

export interface InputProps
  extends
    CopyableTextProps,
    BaseUIProps,
    TypographyProps,
    DisableableProps,
    ReadOnlyProps,
    RequiredProps,
    FocusableProps {
  name?: string;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  minLength?: number;
  maxLength?: number;
  value?: string | number;
  placeholder?: string;
  /** Controls which characters FlowUI accepts without changing the visual input type. */
  inputMode?: "text" | "integer" | "decimal" | "money" | "alphabet";
  /** Currency symbol shown when inputMode is money. */
  currencySymbol?: string;
  type?:
    | "text"
    | "email"
    | "password"
    | "number"
    | "search"
    | "tel"
    | "url"
    | "date"
    | "time";
}
export interface DividerProps extends BaseUIProps {
  orientation?: Orientation;
  label?: string;
}
export interface ImageProps extends BaseUIProps {
  src: string;
  alt: string;
  fit?: "contain" | "cover" | "fill" | "none" | "scale-down";
  loading?: "eager" | "lazy";
  fallbackSrc?: string;
}
export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  badge?: string | number;
  disabled?: boolean;
  separator?: boolean;
  children?: MenuItem[];
}
export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}
export interface DropdownModel {
  display: string | number;
  value: string | number;
  other: any;
  disabled?: boolean;
  group?: string | number;
}
export interface TreeModel extends DropdownModel {
  icon?: string;
  children?: TreeModel[];
  selectable?: boolean;
  hasChildren?: boolean;
}

export interface DropdownBehaviorProps extends BaseUIProps, DisableableProps {
  clearable?: boolean;
  options: DropdownModel[];
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  loading?: boolean;
  hasMore?: boolean;
  loadMoreText?: string;
  grouped?: boolean;
}

export interface MultiSelectProps extends DropdownBehaviorProps {
  value?: Array<string | number>;
  placeholder?: string;
  maxVisibleChips?: number;
  showCheckboxes?: boolean;
  chipTextColor?: ColorValue;
  chipBackgroundColor?: ColorValue;
  chipCloseIconColor?: ColorValue;
}

export interface TreeMultiSelectProps extends BaseUIProps, DisableableProps {
  clearable?: boolean;
  nodes: TreeModel[];
  value?: Array<string | number>;
  expandedValues?: Array<string | number>;
  searchable?: boolean;
  searchPlaceholder?: string;
  placeholder?: string;
  emptyText?: string;
  cascadeSelection?: boolean;
  maxVisibleChips?: number;
  chipTextColor?: ColorValue;
  chipBackgroundColor?: ColorValue;
  chipCloseIconColor?: ColorValue;
}
export type TabSelectedStyle = "underline" | "fill";
export interface TabItem {
  id: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}
export type SortDirection = "asc" | "desc" | null;
export interface SortState {
  field: string;
  direction: SortDirection;
}
export interface TableColumn<T> {
  field: keyof T & string;
  header: string;
  /** False hides this column until the user selects it. */
  defaultVisible?: boolean;
  sortable?: boolean;
  width?: string | number;
  align?: "left" | "center" | "right";
  format?: (value: unknown, row: T) => string | number;
}
export interface TableLoadMoreContext {
  loadedCount: number;
  totalCount?: number;
  loading: boolean;
  hasMore: boolean;
  loadMore: () => void;
}
export type DialogPosition = "center" | "left" | "right" | "top" | "bottom";
export type TooltipLocation = "top" | "right" | "bottom" | "left";
export interface CardProps extends BaseUIProps {
  variant?: "outline" | "elevated" | "filled";
}
export interface SliderProps extends BaseUIProps, DisableableProps {
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  name?: string;
}
export interface SwitchProps extends BaseUIProps, DisableableProps {
  showIcon?: boolean;
  onIcon?: string;
  offIcon?: string;
  checked?: boolean;
  label?: string;
  name?: string;
}
export interface PasswordInputProps extends Omit<InputProps, "type"> {
  showToggle?: boolean;
  visible?: boolean;
}
export interface TreeProps extends BaseUIProps {
  showCheckboxes?: boolean;
  checkedValues?: readonly (string | number)[];
  nodes: TreeModel[];
  value?: string | number;
  defaultExpanded?: boolean;
}
export interface TreeDropdownProps extends BaseUIProps, DisableableProps {
  clearable?: boolean;
  nodes: TreeModel[];
  value?: string | number;
  placeholder?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
}
export interface TooltipProps extends BaseUIProps {
  text: string;
  location?: TooltipLocation;
  delay?: number;
}

export type DateTimeMode = "date" | "time" | "datetime";
export interface DateTimeProps extends BaseUIProps, DisableableProps {
  value?: string;
  mode?: DateTimeMode;
  name?: string;
  min?: string;
  max?: string;
  showDayBoundaryButtons?: boolean;
}
export interface AutocompleteProps extends BaseUIProps, DisableableProps {
  options: DropdownModel[];
  value?: string | number;
  placeholder?: string;
  minCharacters?: number;
}
export interface RatingProps extends BaseUIProps, DisableableProps {
  value?: number;
  maximum?: number;
  precision?: 1 | 0.5;
  readOnly?: boolean;
}
export interface ListboxProps extends BaseUIProps, DisableableProps {
  options: DropdownModel[];
  value?: string | number;
  multiple?: boolean;
}
export interface TimelineItem {
  id: string | number;
  title: string;
  description?: string;
  date?: string;
  icon?: string;
  image?: string;
  other?: any;
}
export interface TimelineProps extends BaseUIProps {
  items: TimelineItem[];
  orientation?: Orientation;
}
export interface PopoverProps extends BaseUIProps {
  open?: boolean;
  placement?: TooltipLocation;
  closeOnOutsideClick?: boolean;
}
export interface FileUploadProps extends BaseUIProps, DisableableProps {
  accept?: string;
  multiple?: boolean;
  preview?: boolean;
  maxSize?: number;
}
export interface CarouselProps extends BaseUIProps {
  activeIndex?: number;
  loop?: boolean;
  showIndicators?: boolean;
  showControls?: boolean;
}
export interface BreadcrumbItem {
  id: string | number;
  text?: string;
  image?: string;
  icon?: string;
  href?: string;
  disabled?: boolean;
  other?: any;
}
export interface BreadcrumbProps extends BaseUIProps {
  separator?: string;
  items: BreadcrumbItem[];
  separatorIcon?: string;
}
export type NotificationType =
  "success" | "error" | "warning" | "info" | "decision";
export type NotificationHorizontal = "left" | "center" | "right";
export type NotificationVertical = "top" | "bottom";
export interface NotificationProps extends BaseUIProps {
  open?: boolean;
  type?: NotificationType;
  horizontal?: NotificationHorizontal;
  vertical?: NotificationVertical;
  duration?: number;
  defaultDuration?: number;
  dismissible?: boolean;
}

export interface KnobProps extends BaseUIProps, DisableableProps {
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  size?: number;
  strokeWidth?: number;
  showValue?: boolean;
  valueSuffix?: string;
  color?: ColorValue;
  trackColor?: ColorValue;
}

export interface OTPInputProps extends BaseUIProps, DisableableProps {
  value?: string;
  length?: number;
  numericOnly?: boolean;
  masked?: boolean;
  name?: string;
}

export interface PhoneCountry {
  code: string;
  name: string;
  dialCode: string;
  flag?: string;
}

export interface PhoneNumberValue {
  countryCode: string;
  dialCode: string;
  number: string;
}

export interface PhoneInputProps extends BaseUIProps, DisableableProps {
  value?: PhoneNumberValue;
  countries: PhoneCountry[];
  searchable?: boolean;
  placeholder?: string;
  name?: string;
}

export type ChartType =
  | "bar"
  | "column"
  | "horizontal-bar"
  | "line"
  | "area"
  | "combo"
  | "pie"
  | "doughnut";

export interface ChartSeries {
  type?: "column" | "line";
  name: string;
  data: number[];
  color?: ColorValue;
}

export interface ChartData {
  labels: string[];
  series: ChartSeries[];
}

export interface ChartProps extends BaseUIProps {
  type?: ChartType;
  data: ChartData;
  height?: number;
  showLegend?: boolean;
  showValues?: boolean;
  animated?: boolean;
}
