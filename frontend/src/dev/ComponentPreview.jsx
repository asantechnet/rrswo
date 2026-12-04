import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Checkbox from "../components/ui/Checkbox";
import ConfirmationDialog from "../components/ui/ConfirmationDialog";
import DataTable from "../components/ui/DataTable";
import DatePicker from "../components/ui/DatePicker";
import Dialog from "../components/ui/Dialog";
import DropdownSelect from "../components/ui/DropdownSelect";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../components/ui/DropdownMenu";
import Field from "../components/ui/Field";
import FilterBar from "../components/ui/FilterBar";
import FilterPopover from "../components/ui/FilterPopover";
import IconButton from "../components/ui/IconButton";
import Input from "../components/ui/Input";
import Pagination from "../components/ui/Pagination";
import RadioGroup from "../components/ui/RadioGroup";
import SearchField from "../components/ui/SearchField";
import Skeleton from "../components/ui/Skeleton";
import Switch from "../components/ui/Switch";
import Textarea from "../components/ui/Textarea";

const demoRecords = [
  {
    id: "demo-1",
    title: "Education programme",
    status: "Published",
    updatedAt: "2026-12-01",
  },
  {
    id: "demo-2",
    title: "Community health activity",
    status: "Draft",
    updatedAt: "2026-11-28",
  },
  {
    id: "demo-3",
    title: "Temporary job listing",
    status: "Published",
    updatedAt: "2026-11-21",
  },
  {
    id: "demo-4",
    title: "Social services article",
    status: "Archived",
    updatedAt: "2026-11-09",
  },
  {
    id: "demo-5",
    title: "Women rights update",
    status: "Draft",
    updatedAt: "2026-10-25",
  },
];

const statusVariants = {
  Archived: "neutral",
  Draft: "warning",
  Published: "success",
};

const categoryOptions = [
  { label: "Education", value: "education" },
  { label: "Health", value: "health" },
  { label: "Social services", value: "social-services" },
];

const statusOptions = [
  { label: "Published", value: "Published" },
  { label: "Draft", value: "Draft" },
  { label: "Archived", value: "Archived" },
];

function DemoCard({ children, description, title }) {
  return (
    <section className="rounded-xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 space-y-1">
        <h2 className="font-heading text-lg font-extrabold text-ink">
          {title}
        </h2>
        {description && (
          <p className="text-sm leading-6 text-muted">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}

function resetPage(setPagination) {
  setPagination((current) => ({ ...current, pageIndex: 0 }));
}

export default function ComponentPreview() {
  const [dir, setDir] = useState("ltr");
  const [language, setLanguage] = useState("en");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [isConfirmationPending, setIsConfirmationPending] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [choice, setChoice] = useState("standard");
  const [category, setCategory] = useState("");
  const [demoDate, setDemoDate] = useState("2026-12-03");
  const [demoDateTime, setDemoDateTime] = useState("2026-12-03T09:30");
  const [demoMonth, setDemoMonth] = useState("2026-12");
  const [demoYear, setDemoYear] = useState("2026");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [draftStatus, setDraftStatus] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [tableState, setTableState] = useState("ready");
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 2 });
  const isRtl = dir === "rtl";
  const sampleText =
    language === "en"
      ? "Dashboard component preview"
      : "پیش‌نمایش اجزای داشبورد";

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return demoRecords.filter(
      (record) =>
        (!normalizedQuery ||
          record.title.toLocaleLowerCase().includes(normalizedQuery)) &&
        (!status || record.status === status),
    );
  }, [query, status]);
  const pageCount = Math.max(
    1,
    Math.ceil(filteredRecords.length / pagination.pageSize),
  );
  const visibleData = tableState === "empty" ? [] : filteredRecords;
  const columns = useMemo(
    () => [
      { accessorKey: "title", header: "Demo title" },
      {
        accessorKey: "status",
        cell: ({ getValue }) => (
          <Badge variant={statusVariants[getValue()] ?? "neutral"}>
            {getValue()}
          </Badge>
        ),
        header: "Status",
      },
      {
        accessorKey: "updatedAt",
        cell: ({ getValue }) =>
          new Intl.DateTimeFormat(language === "en" ? "en" : "fa-AF", {
            dateStyle: "medium",
          }).format(new Date(getValue())),
        header: "Updated",
      },
    ],
    [language],
  );

  function handleQueryChange(event) {
    setQuery(event.target.value);
    resetPage(setPagination);
  }

  function clearFilters() {
    setQuery("");
    setStatus("");
    setDraftStatus("");
    resetPage(setPagination);
  }

  function handleFilterOpenChange(nextOpen) {
    if (nextOpen) setDraftStatus(status);
    setFilterOpen(nextOpen);
  }

  function applyFilters() {
    setStatus(draftStatus);
    resetPage(setPagination);
  }

  const activeFilterCount = Number(Boolean(query)) + Number(Boolean(status));

  return (
    <main
      className="min-h-screen bg-surface-muted px-4 py-6 text-start sm:px-6 lg:px-8"
      dir={dir}
    >
      <div className="mx-auto space-y-6">
        <header className="rounded-xl bg-brand-primary p-6 text-white shadow-card sm:flex sm:items-start sm:justify-between sm:gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-secondary">
              Development only
            </p>
            <h1 className="mt-2 font-heading text-2xl font-extrabold sm:text-3xl">
              {sampleText}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80">
              All content on this screen is clearly marked demo data. It is not
              a dashboard page and is never included in the production route.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2 sm:mt-0">
            <Button
              onClick={() =>
                setLanguage((current) => (current === "en" ? "fa" : "en"))
              }
              size="sm"
              variant="secondary"
            >
              {language === "en" ? "نمونهٔ دری" : "English sample"}
            </Button>
            <Button
              onClick={() =>
                setDir((current) => (current === "ltr" ? "rtl" : "ltr"))
              }
              size="sm"
              variant="outline"
            >
              {isRtl ? "LTR" : "RTL"}
            </Button>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-2">
          <DemoCard
            description="Variants, loading, disabled controls, and icon-only actions."
            title="Actions and feedback"
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button
                startIcon={<Plus aria-hidden="true" className="size-4" />}
              >
                Primary
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="destructive">Destructive</Button>
              <Button disabled>Disabled</Button>
              <Button isLoading>Loading</Button>
              <IconButton aria-label="Add demo item">
                <Plus aria-hidden="true" className="size-4" />
              </IconButton>
              <IconButton
                aria-label="Mark demo item complete"
                variant="secondary"
              >
                <Check aria-hidden="true" className="size-4" />
              </IconButton>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Badge>Neutral</Badge>
              <Badge variant="success">Published</Badge>
              <Badge variant="warning">Draft</Badge>
              <Badge variant="danger">Error</Badge>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          </DemoCard>

          <DemoCard
            description="Representative English and Dari labels can be switched at the top."
            title="Form controls"
          >
            <div className="grid gap-4">
              <Field
                helpText="Demo helper text."
                label={language === "en" ? "Title" : "عنوان"}
                required
              >
                <Input
                  defaultValue={
                    language === "en" ? "Demo record" : "رکورد نمونه"
                  }
                />
              </Field>
              <Field
                error="This demo shows the error treatment."
                label={language === "en" ? "Summary" : "خلاصه"}
              >
                <Textarea defaultValue="Demo content" />
              </Field>
              <Field label={language === "en" ? "Category" : "دسته‌بندی"}>
                <DropdownSelect
                  dir={dir}
                  onValueChange={setCategory}
                  options={categoryOptions}
                  placeholder="Choose demo category"
                  value={category}
                />
              </Field>
              <label className="flex items-center gap-3 text-sm text-ink">
                <Checkbox defaultChecked />
                {language === "en"
                  ? "Show this demo item"
                  : "این مورد نمونه را نشان بده"}
              </label>
              <div className="flex items-center justify-between gap-4">
                <label
                  className="text-sm font-bold text-ink"
                  htmlFor="demo-switch"
                >
                  {language === "en"
                    ? "Enable notifications"
                    : "فعال‌سازی اعلان‌ها"}
                </label>
                <Switch
                  checked={enabled}
                  id="demo-switch"
                  onCheckedChange={setEnabled}
                />
              </div>
              <Field
                label={language === "en" ? "Display option" : "گزینه نمایش"}
              >
                <RadioGroup
                  onValueChange={setChoice}
                  options={[
                    { label: "Standard", value: "standard" },
                    { label: "Compact", value: "compact" },
                  ]}
                  value={choice}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={language === "en" ? "Date" : "تاریخ"}>
                  <DatePicker
                    dir={dir}
                    locale={language}
                    onChange={setDemoDate}
                    value={demoDate}
                  />
                </Field>
                <Field
                  label={language === "en" ? "Date and time" : "تاریخ و زمان"}
                >
                  <DatePicker
                    dir={dir}
                    locale={language}
                    mode="datetime"
                    onChange={setDemoDateTime}
                    value={demoDateTime}
                  />
                </Field>
                <Field label={language === "en" ? "Month" : "ماه"}>
                  <DatePicker
                    dir={dir}
                    locale={language}
                    mode="month"
                    onChange={setDemoMonth}
                    value={demoMonth}
                  />
                </Field>
                <Field label={language === "en" ? "Year" : "سال"}>
                  <DatePicker
                    dir={dir}
                    locale={language}
                    mode="year"
                    onChange={setDemoYear}
                    value={demoYear}
                  />
                </Field>
              </div>
            </div>
          </DemoCard>
        </div>

        <DemoCard
          description="These examples use the actual Radix-backed shared primitives."
          title="Overlays and menu"
        >
          <div className="flex flex-wrap items-center gap-3">
            <Dialog
              closeLabel="Close demo dialog"
              description="This is demo content for checking focus, Escape, and responsive layout."
              onOpenChange={setDialogOpen}
              open={dialogOpen}
              title="Demo dialog"
            >
              <p className="text-sm leading-6 text-muted">
                Use Tab and Shift+Tab to check the focus loop, then press Escape
                to close.
              </p>
              <div className="flex justify-end">
                <Button onClick={() => setDialogOpen(false)} variant="outline">
                  Close
                </Button>
              </div>
            </Dialog>
            <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
            <Button
              onClick={() => setConfirmationOpen(true)}
              variant="destructive"
            >
              Open confirmation
            </Button>
            <ConfirmationDialog
              cancelLabel="Cancel"
              confirmLabel="Remove demo item"
              confirmVariant="destructive"
              description="This affects only the temporary preview state."
              onConfirm={() => {
                setIsConfirmationPending(true);
                window.setTimeout(() => {
                  setIsConfirmed(true);
                  setIsConfirmationPending(false);
                  setConfirmationOpen(false);
                }, 1500);
              }}
              onOpenChange={setConfirmationOpen}
              open={confirmationOpen}
              isPending={isConfirmationPending}
              title="Remove demo item?"
            />
            {isConfirmed && (
              <span
                className="text-sm font-medium text-brand-primary"
                role="status"
              >
                Demo action confirmed.
              </span>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger>
                <Button
                  endIcon={
                    <ChevronDown aria-hidden="true" className="size-4" />
                  }
                  variant="outline"
                >
                  Demo actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent dir={dir}>
                <DropdownMenuLabel>Demo menu</DropdownMenuLabel>
                <DropdownMenuItem>Edit demo data</DropdownMenuItem>
                <DropdownMenuItem disabled>Disabled item</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive>
                  <Trash2 aria-hidden="true" className="size-4" />
                  Remove demo data
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger>
                <IconButton aria-label="Open compact demo menu">
                  <MoreHorizontal aria-hidden="true" className="size-4" />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent dir={dir}>
                <DropdownMenuItem>Demo menu item</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </DemoCard>

        <DemoCard
          description="Temporary data only. Search and status filtering reset pagination; use the state buttons to preview table states."
          title="Table, search, filters, and states"
        >
          <FilterBar
            activeFilterCount={activeFilterCount}
            activeFiltersLabel="active"
            className="mb-4"
            clearLabel="Clear all"
            dir={dir}
            label="Demo table controls"
            onClear={clearFilters}
          >
            <SearchField
              className="min-w-0 flex-1"
              clearLabel="Clear search"
              dir={dir}
              label="Search demo records"
              onChange={handleQueryChange}
              onClear={() => {
                setQuery("");
                resetPage(setPagination);
              }}
              placeholder="Search demo records"
              value={query}
            />
            <FilterPopover
              activeFilterCount={Number(Boolean(status))}
              activeFiltersLabel="active"
              applyLabel="Apply"
              clearLabel="Clear"
              dir={dir}
              onApply={applyFilters}
              onClear={() => setDraftStatus("")}
              onOpenChange={handleFilterOpenChange}
              open={filterOpen}
              title="Filter demo records"
              trigger={
                <Button
                  aria-label="Filter demo records"
                  className="px-2.5 sm:px-3"
                  startIcon={
                    <SlidersHorizontal aria-hidden="true" className="size-4" />
                  }
                  variant="outline"
                >
                  <span className="hidden sm:inline">Filters</span>
                </Button>
              }
            >
              <Field label="Status">
                <DropdownSelect
                  aria-label="Filter demo records by status"
                  dir={dir}
                  onValueChange={setDraftStatus}
                  options={statusOptions}
                  placeholder="All statuses"
                  value={draftStatus}
                />
              </Field>
            </FilterPopover>
          </FilterBar>
          <div className="mb-4 flex flex-wrap gap-2">
            <Button
              onClick={() => setTableState("ready")}
              size="sm"
              variant={tableState === "ready" ? "primary" : "outline"}
            >
              Records
            </Button>
            <Button
              onClick={() => setTableState("loading")}
              size="sm"
              variant="outline"
            >
              Loading
            </Button>
            <Button
              onClick={() => setTableState("empty")}
              size="sm"
              variant="outline"
            >
              Empty
            </Button>
            <Button
              onClick={() => setTableState("error")}
              size="sm"
              variant="outline"
            >
              Error
            </Button>
          </div>
          <DataTable
            columns={columns}
            data={visibleData}
            dir={dir}
            emptyMessage="No demo records match the current search or filter."
            error={tableState === "error"}
            errorMessage="The demo records could not be loaded."
            getRowId={(row) => row.id}
            isLoading={tableState === "loading"}
            loadingLabel="Loading demo records"
            onPaginationChange={setPagination}
            onRetry={() => setTableState("ready")}
            onSortingChange={(updater) => {
              setSorting(updater);
              resetPage(setPagination);
            }}
            pagination={pagination}
            retryLabel="Retry demo data"
            sorting={sorting}
            tableLabel="Temporary component preview data table"
          />
          <Pagination
            canNext={pagination.pageIndex < pageCount - 1}
            canPrevious={pagination.pageIndex > 0}
            dir={dir}
            nextLabel="Next"
            onPageChange={(pageIndex) =>
              setPagination((current) => ({ ...current, pageIndex }))
            }
            pageCount={pageCount}
            pageIndex={pagination.pageIndex}
            paginationLabel="Demo table pagination"
            previousLabel="Previous"
            summary={`Demo page ${Math.min(pagination.pageIndex + 1, pageCount)} of ${pageCount}`}
          />
        </DemoCard>
      </div>
    </main>
  );
}
