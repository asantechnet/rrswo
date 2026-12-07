import { ImagePlus, Trash2, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import Checkbox from "../../components/ui/Checkbox";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import IconButton from "../../components/ui/IconButton";
import ProgressBar from "../../components/ui/ProgressBar";
import SearchField from "../../components/ui/SearchField";
import Tooltip from "../../components/ui/Tooltip";
import EditorPage from "../components/editor/EditorPage";
import { deleteMedia, uploadMedia } from "../media/mediaApi";
import { runBatch } from "../media/runBatch";
import MediaGrid, {
  MediaGridLoadMore,
  MediaGridSkeleton,
} from "../media/MediaGrid";
import { mediaMessages } from "../media/mediaMessages";
import useMediaLibrary from "../media/useMediaLibrary";

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return "—";
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DetailRow({ label, value, truncate = false }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2.5 text-sm last:border-0">
      <dt className="shrink-0 text-muted">{label}</dt>
      <dd className="min-w-0 flex-1 text-end font-semibold text-ink">{truncate ? <Tooltip content={value}><span className="block truncate rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" tabIndex={0}>{value}</span></Tooltip> : value}</dd>
    </div>
  );
}

export default function MediaLibraryPage({ locale }) {
  const messages = mediaMessages[locale] ?? mediaMessages.en;
  const direction = locale === "en" ? "ltr" : "rtl";
  const inputRef = useRef(null);
  const selectAllRef = useRef(null);
  const library = useMediaLibrary();
  const [selected, setSelected] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [chosen, setChosen] = useState(new Map());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [batch, setBatch] = useState(null);
  const [busy, setBusy] = useState(false);
  const [deleteFailures, setDeleteFailures] = useState([]);
  const busyRef = useRef(false);
  const selectedItem =
    library.items.find((item) => item.id === selected?.id) ?? selected;
  const loadedSelected = library.items.filter((item) => chosen.has(item.id)).length;
  const allLoadedSelected = library.items.length > 0 && loadedSelected === library.items.length;

  useEffect(() => {
    if (selectAllRef.current) selectAllRef.current.indeterminate = loadedSelected > 0 && !allLoadedSelected;
  }, [selectionMode, loadedSelected, allLoadedSelected]);

  function changeSearch(value) {
    if (value !== library.search) {
      setChosen(new Map());
      setDeleteFailures([]);
    }
    library.updateSearch(value);
  }

  function toggleBulk(item) {
    if (chosen.has(item.id)) setDeleteFailures((current) => current.filter((failure) => failure.item.id !== item.id));
    setChosen((current) => {
      const next = new Map(current);
      if (next.has(item.id)) next.delete(item.id);
      else next.set(item.id, item);
      return next;
    });
  }

  function toggleLoaded() {
    if (allLoadedSelected) {
      setChosen(new Map());
      setDeleteFailures([]);
    } else {
      setChosen((current) => {
        const next = new Map(current);
        library.items.forEach((item) => next.set(item.id, item));
        return next;
      });
    }
  }

  async function uploadFiles(files, single = false) {
    if (!files.length || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setBatch({ total: files.length, done: 0, failures: [], running: true, showProgress: true });
    let succeeded = 0;
    const failures = [];
    await runBatch(files, 3, async (file) => {
      try {
        const item = await uploadMedia(file);
        succeeded += 1;
        if (single) setSelected(item);
      } catch (uploadError) {
        const apiError = getApiError(uploadError);
        failures.push({ file, reason: apiError.status === 422 ? messages.uploadValidation : messages.uploadFailed });
      }
      setBatch((current) => ({ total: files.length, done: succeeded + failures.length, failures: [...failures], running: true, showProgress: current?.showProgress ?? true }));
    });
    await library.refreshLoaded(succeeded);
    setBatch((current) => ({ total: files.length, done: files.length, failures, running: false, showProgress: current?.showProgress ?? true }));
    if (succeeded) toast.success(messages.uploadResult.replace("{{count}}", succeeded));
    setBusy(false);
    busyRef.current = false;
  }

  function handleUpload(event) {
    const files = Array.from(event.target.files ?? []);
    event.currentTarget.value = "";
    void uploadFiles(files, files.length === 1);
  }

  async function removeBulk() {
    if (busyRef.current || chosen.size === 0) return;
    busyRef.current = true;
    setBusy(true);
    setIsDeleting(true);
    const failures = [];
    const deleted = [];
    await runBatch([...chosen.values()], 3, async (item) => {
      try {
        await deleteMedia(item.id);
        deleted.push(item.id);
      } catch (deleteError) {
        const apiError = getApiError(deleteError);
        const usage = (deleteError.response?.data?.usage ?? []).map((key) => messages.usage[key] ?? key).join(", ");
        failures.push({ item, reason: apiError.code === "MEDIA_IN_USE" ? messages.inUse.replace("{{usage}}", usage) : messages.deleteFailed });
      }
    });
    const deletedIds = new Set(deleted);
    setChosen((current) => new Map([...current].filter(([id]) => !deletedIds.has(id))));
    setSelected((current) => current && deletedIds.has(current.id) ? null : current);
    setDeleteFailures(failures);
    setBulkDeleteOpen(false);
    if (deleted.length) toast.success(messages.deleteResult.replace("{{count}}", deleted.length));
    if (failures.length) toast.error(messages.deleteFailures.replace("{{count}}", failures.length));
    await library.refreshLoaded();
    setIsDeleting(false);
    setBusy(false);
    busyRef.current = false;
  }

  async function removeSelected() {
    if (!selectedItem) return;

    setIsDeleting(true);
    try {
      await deleteMedia(selectedItem.id);
      setDeleteOpen(false);
      setSelected(null);
      setChosen((current) => { const next = new Map(current); next.delete(selectedItem.id); return next; });
      setDeleteFailures((current) => current.filter(({ item }) => item.id !== selectedItem.id));
      await library.refreshLoaded();
      toast.success(messages.deleted);
    } catch (deleteError) {
      const apiError = getApiError(deleteError);
      const usage = Array.isArray(deleteError.response?.data?.usage)
        ? deleteError.response.data.usage
            .map((key) => messages.usage[key] ?? key)
            .join(", ")
        : "";
      toast.error(
        apiError.code === "MEDIA_IN_USE"
          ? messages.inUse.replace("{{usage}}", usage)
          : messages.deleteFailed,
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <EditorPage
      actions={
        <>
          <input
            accept=".jpg,.jpeg,.png,.webp,.ico"
            className="sr-only"
            onChange={handleUpload}
            multiple
            ref={inputRef}
            type="file"
          />
          <Button
            disabled={busy || isDeleting || Boolean(batch?.failures.length)}
            isLoading={busy && Boolean(batch?.running)}
            loadingLabel={messages.uploading}
            onClick={() => inputRef.current?.click()}
            startIcon={<Upload className="size-4" />}
            type="button"
          >
            {messages.uploadMultiple}
          </Button>
        </>
      }
      description={messages.description}
      title={messages.title}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <aside className="order-first h-fit min-w-0 rounded-lg border border-border bg-white p-4 shadow-card lg:order-2 lg:sticky lg:top-24 lg:self-start sm:p-5">
          {selectedItem ? (
            <div className="space-y-4">
              <img
                alt={selectedItem.filename}
                className="aspect-square w-full rounded-md bg-surface-muted object-contain p-4"
                src={selectedItem.url}
              />
              <div>
                <h2 className="font-heading font-extrabold text-ink">
                  {messages.details}
                </h2>
                <dl className="mt-2">
                  <DetailRow
                    label={messages.filename}
                    value={selectedItem.filename}
                    truncate
                  />
                  <DetailRow
                    label={messages.fileType}
                    value={selectedItem.mime_type}
                  />
                  <DetailRow
                    label={messages.fileSize}
                    value={formatBytes(selectedItem.file_size)}
                  />
                  <DetailRow
                    label={messages.dimensions}
                    value={
                      selectedItem.width && selectedItem.height
                        ? `${selectedItem.width} × ${selectedItem.height}`
                        : "—"
                    }
                  />
                  <DetailRow
                    label={messages.uploaded}
                    value={
                      selectedItem.created_at
                        ? new Intl.DateTimeFormat(
                            locale === "fa"
                              ? "fa-AF"
                              : locale === "ps"
                                ? "ps-AF"
                                : "en",
                            { dateStyle: "medium" },
                          ).format(new Date(selectedItem.created_at))
                        : "—"
                    }
                  />
                </dl>
              </div>
              <Button
                className="w-full"
                disabled={busy || isDeleting}
                onClick={() => setDeleteOpen(true)}
                startIcon={<Trash2 className="size-4" />}
                type="button"
                variant="destructive"
              >
                {messages.delete}
              </Button>
            </div>
          ) : (
            <div className="grid h-52 place-items-center text-center">
              <p className="max-w-48 text-sm leading-6 text-muted">
                {messages.selectToInspect ?? messages.select}
              </p>
            </div>
          )}
        </aside>

        <section className="order-2 min-w-0 rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 lg:order-1">
          <SearchField
            clearLabel={messages.clearSearch}
            dir={direction}
            disabled={busy || isDeleting}
            label={messages.search}
            onChange={(event) => changeSearch(event.target.value)}
            onClear={() => changeSearch("")}
            placeholder={messages.searchPlaceholder}
            value={library.search}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button disabled={busy || isDeleting} onClick={() => { setSelectionMode((value) => !value); setChosen(new Map()); setDeleteFailures([]); }} size="sm" type="button" variant="outline">
              {selectionMode ? messages.exitSelection : messages.enterSelection}
            </Button>
            {selectionMode && <>
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md border border-border px-3 text-xs font-bold text-brand-primary" title={messages.selectionHint}>
                <Checkbox checked={allLoadedSelected} className="cursor-pointer" disabled={busy || isDeleting || library.status !== "ready" || !library.items.length} onChange={toggleLoaded} ref={selectAllRef} />
                {messages.selectLoaded}
              </label>
              <Button disabled={!chosen.size || busy || isDeleting} onClick={() => setBulkDeleteOpen(true)} size="sm" startIcon={<Trash2 className="size-3.5" />} type="button" variant="destructive">{messages.deleteAction}</Button>
            </>}
          </div>
          {selectionMode && <p aria-live="polite" className="mt-2 text-[11px] text-slate-400 sm:text-xs">{messages.selectedCount.replace("{{count}}", chosen.size)}</p>}
          {batch && (batch.showProgress || batch.failures.length > 0) && <div aria-live="polite" className="mt-4 rounded-md border border-border bg-surface-muted p-3 text-sm">
            {batch.showProgress && <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs sm:text-sm">{messages.uploadProgress.replace("{{done}}", batch.done).replace("{{total}}", batch.total)}</p>
                {!batch.running && <IconButton aria-label={messages.dismissProgress} className="inline-flex size-7 items-center justify-center rounded-md text-muted hover:bg-slate-200 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary" onClick={() => setBatch((current) => current ? { ...current, showProgress: false } : current)} size="none" type="button" variant="unstyled">
                  <X aria-hidden="true" className="size-4" />
                </IconButton>}
              </div>
              <ProgressBar className="mt-2" label={messages.uploading} max={batch.total} value={batch.done} />
            </>}
            {batch.failures.length > 0 && <><ul className="mt-2 space-y-1 text-red-700">{batch.failures.map(({ file, reason }, index) => <li key={index}><bdi>{file.name}</bdi>: {reason}</li>)}</ul>
              {!batch.running && <div className="mt-3 flex flex-wrap gap-2"><Button disabled={busy || isDeleting} onClick={() => void uploadFiles(batch.failures.map(({ file }) => file))} size="sm" type="button" variant="outline">{messages.retryFailed}</Button><Button disabled={busy || isDeleting} onClick={() => setBatch(null)} size="sm" type="button" variant="outline">{messages.dismissResults}</Button></div>}</>}
          </div>}
          {deleteFailures.length > 0 && <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert"><p>{messages.deleteFailures.replace("{{count}}", deleteFailures.length)}</p><ul className="mt-2 space-y-1">{deleteFailures.map(({ item, reason }) => <li key={item.id}><bdi>{item.filename}</bdi>: {reason}</li>)}</ul></div>}

          <div className="mt-5">
            {library.status === "loading" ? (
              <MediaGridSkeleton />
            ) : library.status === "error" ? (
              <div className="rounded-md border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
                <p>{messages.uploadFailed}</p>
                <Button
                  className="mt-3"
                  onClick={() => {
                    void library.load();
                  }}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  {messages.retry}
                </Button>
              </div>
            ) : library.items.length > 0 ? (
              <>
                <MediaGrid
                  bulkSelection={selectionMode ? new Set(chosen.keys()) : null}
                  items={library.items}
                  messages={messages}
                  onToggleBulk={toggleBulk}
                  selectionDisabled={busy || isDeleting}
                  onSelect={setSelected}
                  selectedId={selectedItem?.id}
                />
                {!busy && !isDeleting && <MediaGridLoadMore
                  error={library.loadMoreError}
                  hasMore={library.hasMore}
                  isLoading={library.isLoadingMore}
                  messages={messages}
                  onLoadMore={library.loadMore}
                />}
              </>
            ) : (
              <div className="grid min-h-64 place-items-center rounded-md border border-dashed border-border bg-surface-muted p-6 text-center">
                <div className="space-y-1.5">
                  <ImagePlus
                    aria-hidden="true"
                    className="mx-auto size-9 text-brand-primary"
                  />
                  <p className="font-bold text-ink">
                    {library.search
                      ? messages.noResultsTitle
                      : messages.emptyTitle}
                  </p>
                  <p className="text-sm text-muted">
                    {library.search
                      ? messages.noResultsDescription
                      : messages.emptyDescription}
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmationDialog
        cancelLabel={messages.cancel}
        confirmLabel={messages.deleteSelected}
        confirmVariant="destructive"
        description={messages.bulkDeleteDescription.replace("{{count}}", chosen.size)}
        dir={direction}
        isPending={isDeleting}
        onConfirm={() => void removeBulk()}
        onOpenChange={setBulkDeleteOpen}
        open={bulkDeleteOpen}
        pendingLabel={messages.deleting}
        title={messages.bulkDeleteTitle}
      />
      <ConfirmationDialog
        cancelLabel={messages.cancel}
        confirmLabel={messages.deleteConfirm}
        confirmVariant="destructive"
        description={messages.deleteDescription}
        dir={direction}
        isPending={isDeleting}
        onConfirm={() => {
          void removeSelected();
        }}
        onOpenChange={setDeleteOpen}
        open={deleteOpen}
        pendingLabel={messages.deleting}
        title={messages.deleteTitle}
      />
    </EditorPage>
  );
}
