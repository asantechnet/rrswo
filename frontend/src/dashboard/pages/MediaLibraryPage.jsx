import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { getApiError } from "../../api/httpClient";
import Button from "../../components/ui/Button";
import ConfirmationDialog from "../../components/ui/ConfirmationDialog";
import SearchField from "../../components/ui/SearchField";
import Tooltip from "../../components/ui/Tooltip";
import EditorPage from "../components/editor/EditorPage";
import { deleteMedia } from "../media/mediaApi";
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
  const library = useMediaLibrary();
  const [selected, setSelected] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const selectedItem =
    library.items.find((item) => item.id === selected?.id) ?? selected;

  async function handleUpload(event) {
    const file = event.target.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    setError("");
    try {
      const item = await library.upload(file);
      setSelected(item);
      toast.success(messages.upload);
    } catch (uploadError) {
      setError(getApiError(uploadError).message || messages.uploadFailed);
    }
  }

  async function removeSelected() {
    if (!selectedItem) return;

    setIsDeleting(true);
    try {
      await deleteMedia(selectedItem.id);
      setDeleteOpen(false);
      setSelected(null);
      await library.load();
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
            ref={inputRef}
            type="file"
          />
          <Button
            disabled={library.isUploading}
            isLoading={library.isUploading}
            loadingLabel={messages.uploading}
            onClick={() => inputRef.current?.click()}
            startIcon={<Upload className="size-4" />}
            type="button"
          >
            {messages.upload}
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
            label={messages.search}
            onChange={(event) => library.updateSearch(event.target.value)}
            onClear={() => library.updateSearch("")}
            placeholder={messages.searchPlaceholder}
            value={library.search}
          />
          {error && (
            <p
              className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              role="alert"
            >
              {error}
            </p>
          )}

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
                  items={library.items}
                  messages={messages}
                  onSelect={setSelected}
                  selectedId={selectedItem?.id}
                />
                <MediaGridLoadMore
                  error={library.loadMoreError}
                  hasMore={library.hasMore}
                  isLoading={library.isLoadingMore}
                  messages={messages}
                  onLoadMore={library.loadMore}
                />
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
