import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListX,
  Pilcrow,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import Button from "../../../components/ui/Button";
import Dialog from "../../../components/ui/Dialog";
import Input from "../../../components/ui/Input";
import Tooltip from "../../../components/ui/Tooltip";
import { getRichTextDocument } from "./richTextValue";

const defaultLabels = {
  addLink: "Add link",
  blockquote: "Blockquote",
  bold: "Bold",
  cancel: "Cancel",
  clearFormatting: "Clear formatting",
  closeDialog: "Close dialog",
  editLink: "Edit link",
  heading2: "Heading 2",
  heading3: "Heading 3",
  italic: "Italic",
  linkAddress: "Link address",
  linkDescription: "Use a complete http or https address.",
  linkInvalid: "Enter a valid http or https address.",
  orderedList: "Numbered list",
  paragraph: "Paragraph",
  redo: "Redo",
  removeLink: "Remove link",
  saveLink: "Save link",
  toolbar: "Text formatting",
  underline: "Underline",
  undo: "Undo",
  unorderedList: "Bulleted list",
};

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

function getHttpUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function ToolbarButton({ active, children, disabled, label, onClick }) {
  return (
    <Tooltip content={label}>
      <button
        aria-label={label}
        aria-pressed={active || undefined}
        className={joinClasses(
          "inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-45",
          active
            ? "bg-brand-primary text-white"
            : "hover:bg-brand-secondary/10 hover:text-brand-primary",
        )}
        disabled={disabled}
        onClick={onClick}
        type="button"
      >
        <span aria-hidden="true">{children}</span>
      </button>
    </Tooltip>
  );
}

/**
 * Controlled TipTap field. Its value is a TipTap JSON document (not HTML).
 * Use RichTextController for React Hook Form integration.
 */
export default function RichTextEditor({
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ariaLabel,
  className,
  contentClassName = "min-h-40",
  dir = "ltr",
  disabled = false,
  id,
  labels: labelsOverride,
  onBlur,
  onChange,
  placeholder = "Write here...",
  readOnly = false,
  value,
}) {
  const labels = { ...defaultLabels, ...labelsOverride };
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const isLocked = disabled || readOnly;
  const documentValue = getRichTextDocument(value);
  const serializedValue = JSON.stringify(documentValue);

  const editor = useEditor({
    immediatelyRender: false,
    content: documentValue,
    editable: !isLocked,
    editorProps: {
      attributes: {
        "aria-describedby": ariaDescribedBy,
        "aria-invalid": ariaInvalid ? "true" : undefined,
        "aria-label": ariaLabel ?? placeholder,
        class: joinClasses(contentClassName,
          "px-3 py-3 text-sm leading-7 text-ink outline-none empty:before:pointer-events-none empty:before:float-left empty:before:h-0 empty:before:text-muted/70 empty:before:content-[attr(data-placeholder)] [&_a]:text-brand-secondary [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-s-4 [&_blockquote]:border-brand-secondary/45 [&_blockquote]:ps-3 [&_blockquote]:text-muted [&_h2]:mt-4 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-extrabold [&_h3]:mt-3 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-extrabold [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_p]:my-2 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6"),
        id,
      },
    },
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false, underline: false }),
      Underline,
      Link.configure({ openOnClick: false, autolink: false }),
      Placeholder.configure({ placeholder }),
    ],
    onBlur: () => onBlur?.(),
    onUpdate: ({ editor: currentEditor }) =>
      onChange?.(currentEditor.getJSON()),
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!isLocked);
  }, [editor, isLocked]);

  useEffect(() => {
    if (!editor || JSON.stringify(editor.getJSON()) === serializedValue) return;
    editor.commands.setContent(documentValue, { emitUpdate: false });
  }, [documentValue, editor, serializedValue]);

  const closeLinkDialog = () => {
    setIsLinkDialogOpen(false);
    setLinkError("");
  };

  const openLinkDialog = () => {
    setLinkUrl(editor?.getAttributes("link").href ?? "");
    setLinkError("");
    setIsLinkDialogOpen(true);
  };

  const saveLink = () => {
    const safeUrl = getHttpUrl(linkUrl.trim());
    if (!safeUrl || !editor) {
      setLinkError(labels.linkInvalid);
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: safeUrl })
      .run();
    closeLinkDialog();
  };

  const command = (callback) => () => callback?.();
  const toolbarDisabled = !editor || isLocked;

  return (
    <div
      className={joinClasses(
        "overflow-hidden rounded-md border bg-white shadow-[0_1px_2px_var(--brand-primary-shadow-035)] transition-colors",
        ariaInvalid
          ? "border-red-500"
          : "border-border focus-within:border-brand-secondary focus-within:ring-2 focus-within:ring-brand-secondary/22",
        isLocked && "bg-surface-muted",
        className,
      )}
      dir={dir}
    >
      <div
        aria-label={labels.toolbar}
        className="flex flex-wrap items-center gap-0.5 border-b border-border bg-surface-muted px-2 py-1.5"
        role="toolbar"
      >
        <ToolbarButton
          active={editor?.isActive("paragraph")}
          disabled={toolbarDisabled}
          label={labels.paragraph}
          onClick={command(() => editor?.chain().focus().setParagraph().run())}
        >
          <Pilcrow className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("heading", { level: 2 })}
          disabled={toolbarDisabled}
          label={labels.heading2}
          onClick={command(() =>
            editor?.chain().focus().toggleHeading({ level: 2 }).run(),
          )}
        >
          <Heading2 className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("heading", { level: 3 })}
          disabled={toolbarDisabled}
          label={labels.heading3}
          onClick={command(() =>
            editor?.chain().focus().toggleHeading({ level: 3 }).run(),
          )}
        >
          <Heading3 className="size-4" />
        </ToolbarButton>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <ToolbarButton
          active={editor?.isActive("bold")}
          disabled={toolbarDisabled}
          label={labels.bold}
          onClick={command(() => editor?.chain().focus().toggleBold().run())}
        >
          <Bold className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("italic")}
          disabled={toolbarDisabled}
          label={labels.italic}
          onClick={command(() => editor?.chain().focus().toggleItalic().run())}
        >
          <Italic className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("underline")}
          disabled={toolbarDisabled}
          label={labels.underline}
          onClick={command(() =>
            editor?.chain().focus().toggleUnderline().run(),
          )}
        >
          <UnderlineIcon className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("bulletList")}
          disabled={toolbarDisabled}
          label={labels.unorderedList}
          onClick={command(() =>
            editor?.chain().focus().toggleBulletList().run(),
          )}
        >
          <List className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("orderedList")}
          disabled={toolbarDisabled}
          label={labels.orderedList}
          onClick={command(() =>
            editor?.chain().focus().toggleOrderedList().run(),
          )}
        >
          <ListOrdered className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          active={editor?.isActive("blockquote")}
          disabled={toolbarDisabled}
          label={labels.blockquote}
          onClick={command(() =>
            editor?.chain().focus().toggleBlockquote().run(),
          )}
        >
          <Quote className="size-4" />
        </ToolbarButton>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <ToolbarButton
          active={editor?.isActive("link")}
          disabled={toolbarDisabled}
          label={editor?.isActive("link") ? labels.editLink : labels.addLink}
          onClick={openLinkDialog}
        >
          <Link2 className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          disabled={toolbarDisabled || !editor?.isActive("link")}
          label={labels.removeLink}
          onClick={command(() => editor?.chain().focus().unsetLink().run())}
        >
          <ListX className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          disabled={toolbarDisabled}
          label={labels.clearFormatting}
          onClick={command(() =>
            editor?.chain().focus().unsetAllMarks().clearNodes().run(),
          )}
        >
          <ListX className="size-4" />
        </ToolbarButton>
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />
        <ToolbarButton
          disabled={toolbarDisabled || !editor?.can().undo()}
          label={labels.undo}
          onClick={command(() => editor?.chain().focus().undo().run())}
        >
          <Undo2 className="size-4" />
        </ToolbarButton>
        <ToolbarButton
          disabled={toolbarDisabled || !editor?.can().redo()}
          label={labels.redo}
          onClick={command(() => editor?.chain().focus().redo().run())}
        >
          <Redo2 className="size-4" />
        </ToolbarButton>
      </div>
      <EditorContent editor={editor} />
      <Dialog
        closeLabel={labels.closeDialog}
        description={labels.linkDescription}
        dir={dir}
        onOpenChange={(open) =>
          open ? setIsLinkDialogOpen(true) : closeLinkDialog()
        }
        open={isLinkDialogOpen}
        title={labels.addLink}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label
              className="block text-sm font-bold text-ink"
              htmlFor={`${id ?? "rich-text"}-link-url`}
            >
              {labels.linkAddress}
            </label>
            <Input
              autoFocus
              id={`${id ?? "rich-text"}-link-url`}
              onChange={(event) => setLinkUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  saveLink();
                }
              }}
              type="url"
              value={linkUrl}
            />
            {linkError && (
              <p className="text-xs font-medium text-red-600" role="alert">
                {linkError}
              </p>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={closeLinkDialog} type="button" variant="outline">
              {labels.cancel}
            </Button>
            <Button onClick={saveLink} type="button">
              {labels.saveLink}
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
