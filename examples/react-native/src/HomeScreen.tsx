import React, { useState } from "react";
import { Platform, View } from "react-native";
import {
  ActivityIndicator,
  Autocomplete,
  Breadcrumb,
  DateTime,
  Chart,
  Tree,
  WorkflowStepper,
  Table,
  Tabs,
  Tooltip,
  AsyncLabel,
  useAsyncLabelStore,
  Avatar,
  Badge,
  BottomSheet,
  Box,
  BusyIndicator,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Chip,
  Dialog,
  Divider,
  FormField,
  FormGroup,
  HC,
  HStack,
  IconButton,
  Image,
  Input,
  MoneyInput,
  Menu,
  MenuItem,
  MenuItemLabel,
  MultiSelect,
  Notification,
  NumberInput,
  OTPInput,
  PasswordInput,
  PhoneInput,
  ProgressBar,
  RadioGroup,
  Rating,
  ScrollContainer,
  SearchInput,
  Section,
  Select,
  Switch,
  Text,
  TextArea,
  Chips,
  VC,
  VCenter,
  VStack,
  useFlowUITheme,
  type SelectOption,
} from "@akin2unde/flowui-react-native";

const countries: SelectOption<{ region: string }>[] = [
  {
    display: "Nigeria",
    value: "NG",
    other: { region: "Africa" },
    group: "Africa",
  },
  {
    display: "Ghana",
    value: "GH",
    other: { region: "Africa" },
    group: "Africa",
  },
  {
    display: "United Kingdom",
    value: "GB",
    other: { region: "Europe" },
    group: "Europe",
  },
  { display: "Unavailable", value: "NA", disabled: true },
];

const products = [
  { name: "Rice", price: 24500 },
  { name: "Beans", price: 18000 },
  { name: 'Oil, "Premium"', price: 18500 },
  { name: "Detergent", price: 9300 },
];
const dateModes = [
  { label: "Date", value: "date" },
  { label: "Time", value: "time" },
  { label: "Both", value: "datetime" },
];

export function HomeScreen() {
  const [workflowHistory, setWorkflowHistory] = useState("");
  const { colors, mode, setMode } = useFlowUITheme();
  const labels = useAsyncLabelStore();
  const [notice, setNotice] = useState<
    "success" | "info" | "warning" | "error" | "decision" | "accept-only" | null
  >(null);
  const [decisionResult, setDecisionResult] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [tags, setTags] = useState(["Design", "QA"]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState("");
  const [amount, setAmount] = useState("");
  const [search, setSearch] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [payment, setPayment] = useState<string | number>("cash");
  const [country, setCountry] = useState<string | number>();
  const [markets, setMarkets] = useState<Array<string | number>>([]);
  const [otp, setOtp] = useState("");
  const [callingCode, setCallingCode] = useState("+234");
  const [phone, setPhone] = useState("");
  const [rating, setRating] = useState(4);
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [chipVisible, setChipVisible] = useState(true);

  const [dateMode, setDateMode] = useState<"date" | "time" | "datetime">(
    "datetime",
  );
  const [dateValues, setDateValues] = useState({
    date: "2026-11-07",
    time: "09:30",
    datetime: "2026-11-07T09:30",
  });
  const [productQuery, setProductQuery] = useState("");
  const [breadcrumbDepth, setBreadcrumbDepth] = useState(3);
  const [activeTab, setActiveTab] = useState("overview");
  const [showReport, setShowReport] = useState(false);
  const [loaded, setLoaded] = useState(2);

  return (
    <View className="flex-1" style={{ backgroundColor: colors.canvas }}>
      <ScrollContainer contentContainerClassName="mx-auto w-full max-w-3xl gap-5 p-4 pb-16 pt-12">
        <VStack className="gap-2">
          <HStack className="items-center justify-between gap-3">
            <Text className="text-3xl font-black">FlowUI Native</Text>
            <Badge tone="success">{Platform.OS}</Badge>
          </HStack>
          <Text muted>Expo, Android, iOS and web from the same controls.</Text>
          <ButtonGroup
            value={mode}
            onValueChange={(value) =>
              setMode(value as "light" | "dark" | "system")
            }
            options={[
              { label: "Light", value: "light" },
              { label: "Dark", value: "dark" },
              { label: "System", value: "system" },
            ]}
          />
        </VStack>

        <Card className="gap-4">
          <Text className="text-lg font-bold">Workflow stepper</Text>
          <WorkflowStepper
            getHistoryActions={() => ({
              onViewComment: () =>
                setWorkflowHistory("Comment: Oil level checked."),
              onViewSavedForm: () =>
                setWorkflowHistory("Saved form: Oil level — Normal."),
            })}
            stages={[
              { Id: "truck", Label: "Truck assigned", IsCompleted: true },
              {
                Id: "oil",
                Label: "Oil checked",
                IsCompleted: true,
                Activity: [
                  { Action: "Submit inspection", Actor: "Alex Morgan" },
                ],
              },
              { Id: "safety", Label: "Safety passed", IsCompleted: true },
              {
                Id: "repair",
                Label: "Repair",
                IsCurrent: true,
                Actions: [
                  { Label: "Start repair" },
                  { Label: "Send for inspection" },
                  { Label: "Request cancellation", IsReadonly: true },
                ],
              },
            ]}
          />
          {workflowHistory ? (
            <Text accessibilityLiveRegion="polite">{workflowHistory}</Text>
          ) : null}
          <Tree
            defaultExpanded
            showCheckboxes
            nodes={[
              {
                value: "movies",
                display: "Movies",
                icon: "★",
                other: null,
                children: [
                  {
                    value: "scarface",
                    display: "Scarface",
                    icon: "▣",
                    other: null,
                  },
                  {
                    value: "serpico",
                    display: "Serpico",
                    icon: "▣",
                    other: null,
                  },
                ],
              },
            ]}
          />
          <Chart
            type="combo"
            data={{
              labels: ["Mon", "Tue", "Wed"],
              series: [
                { name: "Sales", data: [20, 35, 28] },
                { name: "Target", data: [25, 25, 32] },
              ],
            }}
          />
        </Card>

        <Card className="gap-4">
          <Text className="text-lg font-bold">Date and time</Text>
          <Text muted>
            Choose the month or year directly from the calendar header.
          </Text>
          <ButtonGroup
            options={dateModes}
            value={dateMode}
            onValueChange={(next) => setDateMode(next as typeof dateMode)}
          />
          <DateTime
            backgroundColor="#faf5ff"
            textColor="#3b1760"
            iconColor="#8a16d1"
            mode={dateMode}
            value={dateValues[dateMode]}
            onValueChange={(next) =>
              setDateValues((previous) => ({ ...previous, [dateMode]: next }))
            }
          />
          <Tooltip
            text="Long press on touch, or hover on web"
            location="bottom"
          >
            <Text>Picker help</Text>
          </Tooltip>
        </Card>

        <Card className="gap-4">
          <Text className="text-lg font-bold">Product inventory</Text>
          <Breadcrumb
            separator="/"
            items={[
              { id: 1, text: "Home" },
              { id: 2, text: "Inventory" },
              { id: 3, text: "Products" },
            ].slice(0, breadcrumbDepth)}
            onSelect={(id) => setBreadcrumbDepth(Number(id))}
          />
          <Autocomplete
            items={products.map((item) => item.name)}
            value={productQuery}
            onChangeText={setProductQuery}
            placeholder="Search products"
          />
          <Button
            variant="outline"
            onPress={() => {
              setShowReport(!showReport);
              setActiveTab(showReport ? "overview" : "report");
            }}
          >
            {showReport ? "Remove report tab" : "Add report tab"}
          </Button>
          <Tabs
            value={activeTab}
            onChange={setActiveTab}
            tabs={[
              {
                id: "overview",
                label: "Overview",
                icon: <Text>◉</Text>,
                content: <Text>Inventory overview</Text>,
              },
              ...(showReport
                ? [
                    {
                      id: "report",
                      label: "Report",
                      content: <Text>Inventory report</Text>,
                    },
                  ]
                : []),
            ]}
          />
          <Table
            data={products.slice(0, loaded)}
            columns={[
              { field: "name", header: "Product" },
              {
                field: "price",
                header: "Price",
                format: (price) => `NGN ${Number(price).toLocaleString()}`,
              },
            ]}
            columnsConfigurable
            exportable
            totalCount={products.length}
            onLoadMore={() =>
              setLoaded((count) => Math.min(count + 2, products.length))
            }
            renderLoadMore={({
              loadedCount,
              totalCount,
              hasMore,
              loadMore,
            }) => (
              <VStack className="gap-2">
                <Text>
                  {loadedCount} of {totalCount} products loaded
                </Text>
                {hasMore && (
                  <Button onPress={loadMore}>Show more products</Button>
                )}
              </VStack>
            )}
          />
        </Card>

        <Card className="gap-4">
          <Text className="text-lg font-bold">AsyncLabel</Text>
          <Text>Repeated codes share one resolver request.</Text>
          <AsyncLabel lookup="customerName" code="CUS001" />
          <AsyncLabel lookup="customerName" code="CUS001" />
          <AsyncLabel lookup="customerName" code="CUS002" />
          <AsyncLabel
            lookup="customerName"
            code="CUS003"
            fallback="Customer not found"
          />
          <Button
            variant="outline"
            onPress={() => labels.invalidate("customerName")}
          >
            Resolve again
          </Button>
        </Card>
        <Card className="gap-4">
          <Section
            title="Layout, media and actions"
            description="Box, HC/VC stacks, centering, image, avatar, chip and icon controls."
          >
            <VC className="gap-3">
              <Box className="rounded-2xl bg-violet-50 p-3 dark:bg-slate-900">
                <HC className="items-center justify-between gap-3">
                  <Avatar fallback="Flow UI" />
                  <Image
                    source={{ uri: "https://picsum.photos/160/96" }}
                    accessibilityLabel="Example product"
                    className="h-16 w-28 rounded-xl"
                  />
                  <IconButton
                    label="Add item"
                    icon={<Text className="text-lg font-black">+</Text>}
                    variant="outline"
                  />
                </HC>
              </Box>
              <VCenter className="min-h-16 rounded-2xl border border-dashed border-violet-300">
                <ActivityIndicator />
                <Text muted>VCenter</Text>
              </VCenter>
              <Menu
                placement="bottom"
                trigger={() => (
                  <Box className="rounded-xl border px-4 py-3">
                    <Text>More actions</Text>
                  </Box>
                )}
              >
                <MenuItem textValue="Membership">
                  <MenuItemLabel>Membership</MenuItemLabel>
                </MenuItem>
              </Menu>
              {chipVisible ? (
                <Chip selected onRemove={() => setChipVisible(false)}>
                  Removable chip
                </Chip>
              ) : (
                <Button variant="ghost" onPress={() => setChipVisible(true)}>
                  Restore chip
                </Button>
              )}
            </VC>
          </Section>
        </Card>

        <Card elevated className="gap-4 rounded-3xl p-5">
          <Section
            title="FormGroup"
            description="Groups related controls, labels, help and errors."
          >
            <FormGroup
              title="Product"
              description="Average Tailwind-styled form example."
            >
              <FormField
                label="Product name"
                required
                helpText="Use the name customers recognise."
              >
                <Input
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. Premium noodles"
                  className="h-14 rounded-2xl px-4 text-base"
                />
              </FormField>
              <FormField label="Password">
                <PasswordInput value={password} onChangeText={setPassword} />
              </FormField>
              <FormField label="Tags">
                <Chips
                  accessibilityLabel="Tags"
                  value={tags}
                  onValueChange={setTags}
                  placeholder="Type a tag and press Enter"
                />
              </FormField>
              <FormField label="Description">
                <TextArea
                  value={notes}
                  onValueChange={setNotes}
                  placeholder="Description"
                />
              </FormField>
              <HStack className="gap-3">
                <FormField label="Quantity" className="flex-1">
                  <NumberInput
                    value={quantity}
                    onValueChange={setQuantity}
                    min={1}
                    max={100}
                    step={1}
                  />
                </FormField>
                <FormField label="Amount" className="flex-1">
                  <MoneyInput value={amount} onValueChange={setAmount} />
                </FormField>
              </HStack>
              <FormField label="Country">
                <Select
                  items={countries}
                  value={country}
                  onValueChange={setCountry}
                  clearable
                  onClear={() => setCountry(undefined)}
                  searchable
                />
              </FormField>
              <FormField label="Markets">
                <MultiSelect
                  items={countries}
                  value={markets}
                  onValueChange={setMarkets}
                  clearable
                  searchable
                />
              </FormField>
              <Checkbox
                checked={accepted}
                onCheckedChange={setAccepted}
                label="I confirm the details"
              />
              <RadioGroup
                horizontal
                value={payment}
                onValueChange={setPayment}
                options={[
                  { label: "Cash", value: "cash" },
                  { label: "Transfer", value: "transfer" },
                ]}
              />
              <Switch
                value={enabled}
                onValueChange={setEnabled}
                label="Product active"
              />
              <Button
                fullWidth
                onPress={() => {
                  setBusy(true);
                  setTimeout(() => setBusy(false), 1200);
                }}
                className="rounded-2xl bg-violet-600"
              >
                Save product
              </Button>
            </FormGroup>
          </Section>
        </Card>

        <Card className="gap-4">
          <Section
            title="Special inputs"
            description="Search, OTP and phone controls."
          >
            <SearchInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search products"
            />
            <OTPInput value={otp} onValueChange={setOtp} />
            <PhoneInput
              countryCode={callingCode}
              number={phone}
              onCountryCodeChange={setCallingCode}
              onNumberChange={setPhone}
            />
            <Rating value={rating} onValueChange={setRating} />
          </Section>
        </Card>

        <Card className="gap-4">
          <Section
            title="Feedback and overlays"
            description="Progress, alerts, dialog and bottom sheet."
          >
            <ProgressBar value={68} />
            <HStack className="flex-wrap gap-2">
              {(
                [
                  "success",
                  "info",
                  "warning",
                  "error",
                  "decision",
                  "accept-only",
                ] as const
              ).map((kind) => (
                <Button
                  key={kind}
                  variant="outline"
                  onPress={() => {
                    setNotice(kind);
                    setDecisionResult("");
                  }}
                >
                  {
                    {
                      success: "Success",
                      info: "Info",
                      warning: "Warning",
                      error: "Long error",
                      decision: "Decision",
                      "accept-only": "Accept only",
                    }[kind]
                  }
                </Button>
              ))}
            </HStack>
            {notice && (
              <Notification
                key={notice}
                type={notice === "accept-only" ? "decision" : notice}
                title={
                  {
                    success: "Saved successfully",
                    info: "Update available",
                    warning: "Check required fields",
                    error: "Could not save changes",
                    decision: "Reassign ticket?",
                    "accept-only": "Review required",
                  }[notice]
                }
                message={
                  {
                    success: "Your changes have been saved.",
                    info: "A new version is ready.",
                    warning: "Two fields need your attention.",
                    error:
                      "Ticket #1042 changed while you were editing. Reload it and apply your changes again.",
                    decision: "",
                    "accept-only": "Read the handoff notes before continuing.",
                  }[notice]
                }
                details={
                  notice === "error" ? (
                    <Text>
                      Conflict detected. The ticket changed after this edit was
                      opened.
                    </Text>
                  ) : undefined
                }
                accept={
                  notice === "decision" || notice === "accept-only"
                    ? {
                        label:
                          notice === "decision"
                            ? "Reassign"
                            : "Open handoff notes",
                        onClick: () =>
                          setDecisionResult(
                            notice === "decision"
                              ? "Ticket reassigned."
                              : "Handoff notes opened.",
                          ),
                      }
                    : undefined
                }
                cancel={
                  notice === "decision"
                    ? {
                        label: "Cancel",
                        onClick: () =>
                          setDecisionResult("Reassignment cancelled."),
                      }
                    : undefined
                }
                onClose={() => setNotice(null)}
              >
                {notice === "decision" && (
                  <Text>Ticket #1042 · Support → Development</Text>
                )}
              </Notification>
            )}
            {decisionResult ? <Text>{decisionResult}</Text> : null}
            <Divider />
            <HStack className="flex-wrap gap-3">
              <Button variant="outline" onPress={() => setDialog(true)}>
                Open dialog
              </Button>
              <Button variant="secondary" onPress={() => setSheet(true)}>
                Open sheet
              </Button>
            </HStack>
          </Section>
        </Card>
      </ScrollContainer>

      <Dialog
        visible={dialog}
        onClose={() => setDialog(false)}
        header={<Text className="text-lg font-bold">Responsive dialog</Text>}
        footer={<Button onPress={() => setDialog(false)}>Close</Button>}
      >
        <Text>
          This is rendered by React Native Modal on mobile and React Native Web
          in the browser.
        </Text>
      </Dialog>

      <BottomSheet
        visible={sheet}
        onClose={() => setSheet(false)}
        title="Actions"
      >
        <VStack className="gap-3">
          <Button onPress={() => setSheet(false)}>Continue</Button>
          <Button variant="ghost" onPress={() => setSheet(false)}>
            Cancel
          </Button>
        </VStack>
      </BottomSheet>

      <BusyIndicator visible={busy} message="Saving product..." />
    </View>
  );
}
