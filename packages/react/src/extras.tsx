import {
  enabledSelectableDescendants,
  resolveTooltipLocation,
  toggleTreeCheck,
  treeCheckState,
} from "@akin2unde/flowui-core";
import {
  useRef,
  useState,
  type CSSProperties,
  type ChangeEventHandler,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import type {
  CardProps as CoreCardProps,
  SliderProps as CoreSliderProps,
  SwitchProps as CoreSwitchProps,
  TooltipProps as CoreTooltipProps,
  TreeModel,
  TreeProps as CoreTreeProps,
} from "@akin2unde/flowui-core";
import { useFlowProps } from "./helpers";
import { Icon } from "./primitives";

export interface CardProps extends PropsWithChildren<CoreCardProps> {
  header?: ReactNode;
  footer?: ReactNode;
}

export function Card({
  children,
  header,
  footer,
  variant = "outline",
  ...props
}: CardProps) {
  const flow = useFlowProps("fui-card", props);

  return (
    <article {...flow} data-variant={variant}>
      {header && <header className="fui-card-header">{header}</header>}
      <div className="fui-card-body">{children}</div>
      {footer && <footer className="fui-card-footer">{footer}</footer>}
    </article>
  );
}

export interface SliderProps extends CoreSliderProps {
  onChange?: (value: number) => void;
  onValueChange?: (value: number) => void;
  showValue?: boolean;
}

export function Slider({
  min = 0,
  max = 100,
  step = 1,
  value = 0,
  name,
  disabled,
  onChange,
  onValueChange,
  showValue = true,
  ...props
}: SliderProps) {
  const flow = useFlowProps("fui-slider-wrap", props);

  return (
    <div {...flow}>
      <input
        className="fui-slider"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        name={name}
        disabled={disabled}
        onChange={(event) => {
          const next = Number(event.target.value);
          onChange?.(next);
          onValueChange?.(next);
        }}
      />
      {showValue && <output className="fui-slider-value">{value}</output>}
    </div>
  );
}

export interface SwitchProps extends CoreSwitchProps {
  onChange?: (checked: boolean) => void;
  onValueChange?: (checked: boolean) => void;
}

export function Switch({
  checked = false,
  showIcon = true,
  onIcon = "✓",
  offIcon = "×",
  label,
  name,
  disabled,
  onChange,
  onValueChange,
  ...props
}: SwitchProps) {
  const flow = useFlowProps("fui-switch-label", props);

  return (
    <label {...flow}>
      <input
        className="fui-switch-input"
        type="checkbox"
        role="switch"
        checked={checked}
        name={name}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.checked;
          onChange?.(next);
          onValueChange?.(next);
        }}
      />
      <span className="fui-switch-track" aria-hidden="true">
        <span className="fui-switch-thumb">
          {showIcon && (checked ? onIcon : offIcon)}
        </span>
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}

interface TreeNodeProps {
  node: TreeModel;
  value?: string | number;
  expanded: Set<string | number>;
  checked?: ReadonlySet<string | number>;
  onCheck?: (node: TreeModel) => void;
  onToggle: (value: string | number) => void;
  onSelect?: (node: TreeModel) => void;
}

function TreeNode({
  node,
  value,
  expanded,
  checked,
  onCheck,
  onToggle,
  onSelect,
}: TreeNodeProps) {
  const hasChildren = Boolean(node.children?.length);
  const isExpanded = expanded.has(node.value);
  const checkState = checked && treeCheckState(node, checked);

  return (
    <li
      className="fui-tree-item"
      role="treeitem"
      aria-expanded={hasChildren ? isExpanded : undefined}
    >
      <div
        className={`fui-tree-row${value === node.value ? " fui-tree-row-selected" : ""}`}
      >
        <button
          className="fui-tree-toggle"
          type="button"
          aria-label={isExpanded ? "Collapse" : "Expand"}
          disabled={!hasChildren}
          onClick={() => hasChildren && onToggle(node.value)}
        >
          {hasChildren && (
            <Icon
              icon={`fa-solid fa-chevron-${isExpanded ? "down" : "right"}`}
            />
          )}
        </button>
        {checked && (
          <input
            type="checkbox"
            aria-label={String(node.display)}
            aria-checked={checkState}
            ref={(input) => {
              if (input) input.indeterminate = checkState === "mixed";
            }}
            checked={checkState === true}
            disabled={
              node.disabled ||
              node.selectable === false ||
              !enabledSelectableDescendants(node).length
            }
            onChange={() => onCheck?.(node)}
          />
        )}
        {node.icon && <Icon icon={node.icon} />}
        <button
          className="fui-tree-select"
          type="button"
          onClick={() => onSelect?.(node)}
        >
          {node.display}
        </button>
      </div>
      {hasChildren && isExpanded && (
        <ul className="fui-tree-children" role="group">
          {node.children?.map((child) => (
            <TreeNode
              key={child.value}
              node={child}
              value={value}
              expanded={expanded}
              checked={checked}
              onCheck={onCheck}
              onToggle={onToggle}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export interface TreeProps extends Omit<CoreTreeProps, "nodes"> {
  nodes: TreeModel[];
  onCheckedValuesChange?: (values: (string | number)[]) => void;
  onSelect?: (node: TreeModel) => void;
}

export function Tree({
  nodes,
  value,
  defaultExpanded = false,
  showCheckboxes = false,
  checkedValues,
  onCheckedValuesChange,
  onSelect,
  ...props
}: TreeProps) {
  const initialValues = defaultExpanded ? nodes.map((node) => node.value) : [];
  const [expanded, setExpanded] = useState<Set<string | number>>(
    new Set(initialValues),
  );
  const [draft, setDraft] = useState<(string | number)[]>([]);
  const checked = new Set(checkedValues ?? draft);
  const toggleCheck = (node: TreeModel) => {
    const next = toggleTreeCheck(node, [...checked]);
    if (checkedValues === undefined) setDraft(next);
    onCheckedValuesChange?.(next);
  };
  const flow = useFlowProps("fui-tree fui-tree-view", props);

  const toggle = (nodeValue: string | number) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(nodeValue)) next.delete(nodeValue);
      else next.add(nodeValue);
      return next;
    });
  };

  return (
    <ul {...flow} role="tree">
      {nodes.map((node) => (
        <TreeNode
          key={node.value}
          node={node}
          value={value}
          expanded={expanded}
          checked={showCheckboxes ? checked : undefined}
          onCheck={toggleCheck}
          onToggle={toggle}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

export interface TooltipProps extends PropsWithChildren<CoreTooltipProps> {}

export function Tooltip({
  children,
  text,
  location = "top",
  delay = 150,
  ...props
}: TooltipProps) {
  const flow = useFlowProps("fui-tooltip", props);
  const tip = useRef<HTMLSpanElement>(null);
  const [placed, setPlaced] = useState(location);
  const position = (anchor: HTMLSpanElement) => {
    if (tip.current)
      setPlaced(
        resolveTooltipLocation(
          location,
          anchor.getBoundingClientRect(),
          tip.current.getBoundingClientRect(),
          { width: window.innerWidth, height: window.innerHeight },
        ),
      );
  };
  const tooltipStyle = {
    ...flow.style,
    "--fui-tooltip-delay": `${delay}ms`,
  } as CSSProperties;

  return (
    <span
      {...flow}
      style={tooltipStyle}
      data-location={placed}
      onMouseEnter={(event) => position(event.currentTarget)}
      onFocus={(event) => position(event.currentTarget)}
    >
      {children}
      <span ref={tip} className="fui-tooltip-content" role="tooltip">
        {text}
      </span>
    </span>
  );
}
