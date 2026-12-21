# FlowUI 1.0.20

The WorkflowStepper opens a popover from past action badges when comment or saved form callbacks are available. The React, Angular, React Native, and Blazor examples demonstrate both options.

# FlowUI 1.0.19

Connected workflow stage labels are centered over their markers by default. Long labels fit within the distance to adjacent markers and retain their overflow tooltip. Set `stageLabelAlign="start"` to keep the previous alignment.

# FlowUI 1.0.18

The connected React WorkflowStepper overlays the Reassign badge on the action button’s upper-right corner or on the current stage marker when no action is available.

# FlowUI 1.0.17

Workflow activity details are centered below each visited action and constrained to the space between the adjacent stage markers. Long actor labels keep their overflow tooltip.

# FlowUI 1.0.16

Connected WorkflowStepper stage labels truncate within the distance between markers to prevent overlap. The full label remains available in a tooltip.

# FlowUI 1.0.15

The React WorkflowStepper example uses the blue theme, puts stage labels above the markers, and shows actor names and dates below visited actions.

# FlowUI 1.0.14

In the connected React WorkflowStepper, visited stages use solid circles with
checkmarks, and the current stage uses an outline. Stage and action labels default
to 14px regular. Set `stageTextStyle` and `stageLabelMaxWidth` to tune the stage
labels, or customize action typography with `actionButtonStyle` and
`visitedActionStyle`.
Activity details sit below the visited action badge with a compact date and
tooltip for truncated actor names. Use `activityTimeZone` to set the display
zone (UTC by default).

# FlowUI 1.0.13

Selecting an action from the React WorkflowStepper menu opens Pass On Task
immediately when `onPassOn` is supplied. Pass On Task and Reassign Task each
show one context label. Use `workflowPopoverStyles.stageLabel` or the per-form
override to customize its background and text colors.

# FlowUI 1.0.12

The React WorkflowStepper supports a connected horizontal action layout.
Provide `onPassOn` to enable it by default or set `actionLayout="connected"`
explicitly. Completed stages use their last recorded activity action as a
read-only badge. The primary action opens Pass On, and a separate menu lets
users switch actions when multiple options exist.

Use `actionButtonStyle` and `visitedActionStyle` for background and text
colors, and `actionLabelMaxWidth` to configure the single-line width limit.
Tooltips appear on hover or keyboard focus when a label is truncated.

# FlowUI 1.0.11

The React WorkflowStepper offers anchored Reassign and Pass On forms. The Pass On
form is enabled by supplying `onPassOn`, with optional `loadPassOnAssignees`
for assignee selection. The existing action selection callback continues to
work when `onPassOn` is omitted. Both forms stay open on outside clicks and
expose separate cancel callbacks and shared or per-form color overrides.

# FlowUI 1.0.10

- Workflow steppers support a single action, target stage IDs, stage activity and assignee details, and self-reassignment. Use `showStageInfo={false}` to hide stage details.
- The date and time picker anchors its overlay to the full field width, tracks the field on web scroll and resize, and opens above when there is more room.
- Switch thumb icons are on by default. Set `showIcon={false}` to hide them or supply `onIcon` and `offIcon` to customize the glyphs.
- Text input and textarea controls support opt-in `showCopy`. Password inputs remain masked and omit the copy action.

FlowUI renders reassignment when the application supplies stage eligibility and a callback. React and React Native use `onReassign`, Angular uses `reassignAction`, and Blazor uses `OnReassign`. The application supplies the callback to update its own data. Omit reassignment data and mark the stage disabled for viewers with no available actions.

# FlowUI 1.0.9

- Chips use themed MultiSelect borders, pill colors and circular close buttons. Chip border and close background colors are independently customizable.
- DateTime supports direct month and year selection with arrow navigation and existing date/time constraints.

# FlowUI 1.0.8

- Added a Chips input for React, Angular, React Native and Blazor. It binds a list of strings, commits on Enter, and supports removal, disabling and custom styling. Each framework includes an example and documentation.

# FlowUI 1.0.7

- Added string-valued `onValueChange` to React TextArea and PasswordInput and to React Native text inputs, including TextArea. Existing callbacks remain supported.
- Added value-change callbacks to DateTime in React and React Native and aligned additional form and selection controls with their platform conventions.

# FlowUI 1.0.6

- React and Angular tables accept model interfaces directly while checking column fields against the row type.

# FlowUI 1.0.5

- Aligns the React DateTime date and time chevrons with the trailing edge of their triggers.

# FlowUI 1.0.4

- Fixed width handling for web DateTime, money inputs and Workflow Stepper.
- Added direct background color support for Divider across React, Angular, React Native and Blazor.
- Added a width prop for React Native DateTime, MoneyInput and Workflow Stepper, and aligned Blazor DateTime, NumberInput and Workflow Stepper sizing with their visible containers.

# FlowUI 1.0.3

- Added the horizontal and vertical Workflow Stepper with an action picker, stage events and scroll overflow.
- Added optional tri-state tree checkboxes, node icons and table divider controls.
- Expanded chart types and refined chip spacing, phone entry and date/time and rating previews.

# FlowUI 1.0.2 — control customization

- Added button `text` / `Text` fallback while preserving children and projected content.
- Added visible field background, text, icon, placeholder and picker colour customization; retained React Native’s detailed style props.
- Added input minimum, maximum, step and text-length constraints to the adapters. React Native reports range/minimum-length validation on blur through `onValidationChange`.
- Improved native attributes/events and focus refs, dropdown form/keyboard behaviour, dialog focus handling, popover trigger composition, and table cell/header templates and stable row identities.
- Updated all four frameworks’ documentation/examples. React examples use direct named imports and self-contained state where needed.
- Aligned JavaScript packages and their FlowUI dependencies at 1.0.2. No packages have been published by this update.
- See [Control customization](docs/CONTROL-CUSTOMIZATION.md) for exact APIs and platform differences.

## Earlier notes

# FlowUI 1.0.0

- Updated the Angular adapter and example to Angular 22.2.5 and the Angular CLI and packaging tools to 22.2.6. The Angular adapter now declares Angular 22 as its peer requirement.
- Updated the browser React adapter and example to React and React DOM 19.3.1.
- Updated the npm workspace toolchain to TypeScript 6.0 and Vitest 4. The Expo sample uses its SDK-pinned React version.

- React `Input` and `PasswordInput` forward `autoComplete` to the native input.
- React `PasswordInput` puts `id` on the native input so `Label htmlFor` can target it.
  If your CSS selected the old wrapper ID, use `className` to style the wrapper.
- Angular `fui-input` and `fui-password-input` forward `autoComplete` and use the
  native field as the label target without duplicating its ID on the component host.
- React Native already forwards `autoComplete`, `textContentType`, and `nativeID`
  through both input controls.
- Aligned the npm workspace packages and the Blazor package at `1.0.0`.

## Previous release

### FlowUI 0.3.0 — development build

- Added framework-neutral code-to-label batching, in-flight deduplication, a bounded
  provider-owned cache, timeouts, invalidation and saved-result priming.
- Added AsyncLabel providers/components for React, Angular and React Native, with
  small inline loading indicators, missing-value fallback and scope isolation.
- Added searchable sidebar documentation in both browser examples, one selected
  component page, framework usage tabs and source-generated property references.
- Separated selected and hovered dropdown states and added spacing between rows.
  Verified single selection closes the menu in both browser adapters.
- Added a native AsyncLabel gallery example, validated HTTP batch and individual
  resolver examples, and a FlowORM repository integration reference.
- Retained the prior clean-build and npm tarball safeguards. Versions are aligned
  at 0.3.0; nothing has been published to npm. Blazor remains planned.

See [AsyncLabel usage](docs/ASYNC-LABEL.md) and the
[screenshot guide](docs/USAGE-IMAGE-GUIDE.md).

## Validation

Package and browser example builds, native example type checking and Expo web export, package entry
point checks, TypeScript checks, 34 unit/packaging tests and formatting pass.
Browser checks cover all 44 selected component pages in both React and Angular,
loading/resolution, batching call counts, refresh, priming, dropdown closing,
separate hover colours, framework tab usage and a 390px mobile layout.
Native component rendering is covered using mocked primitives in unit tests and
the actual Expo web build (four inline loaders, shared names, missing fallback and
refresh all pass). Physical Android/iOS devices have not been tested.

## Local setup

```bash
npm ci
npm run setup:react-native-example
npm run build
npm test
npm run dev:react
# Or: npm run dev:angular
# Or: npm run dev:react-native
```
