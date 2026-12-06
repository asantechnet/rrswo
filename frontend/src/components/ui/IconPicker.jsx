import { useState } from "react";
import { Popover } from "radix-ui";
import { ChevronDown, CircleHelp } from "lucide-react";
import Input from "./Input";
import Tooltip from "./Tooltip";

export default function IconPicker({ value, onChange, icons, labels, names = {}, searchLabel, emptyLabel, label, dir, id, ...props }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const Icon = icons[value] || CircleHelp;
  const results = Object.keys(icons).filter((key) => `${key} ${labels[key] || ""} ${names[key] || ""}`.toLowerCase().includes(search.trim().toLowerCase()));
  return <Popover.Root open={open} onOpenChange={setOpen}>
    <Popover.Trigger asChild><button id={id} {...props} type="button" aria-label={label} className="flex min-h-10 w-full items-center justify-between rounded-md border border-border bg-white px-3 text-brand-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary"><Icon aria-hidden="true" className="size-5" /><ChevronDown aria-hidden="true" className="size-4" /></button></Popover.Trigger>
    <Popover.Portal><Popover.Content dir={dir} sideOffset={6} align="start" className="z-50 w-[min(20rem,calc(100vw-2rem))] rounded-lg border border-border bg-white p-3 shadow-xl">
      <Input aria-label={searchLabel} placeholder={searchLabel} value={search} onChange={(event) => setSearch(event.target.value)} />
      {results.length ? <div className="mt-3 grid max-h-56 grid-cols-6 gap-1 overflow-y-auto" role="group" aria-label={label}>{results.map((key) => { const Item = icons[key]; const name = names[key] || labels[key] || key; return <Tooltip key={key} content={name}><button type="button" aria-label={name} aria-pressed={key === value} onClick={() => { onChange(key); setOpen(false); }} className={`grid size-10 place-items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary ${key === value ? "bg-brand-primary text-white" : "text-ink hover:bg-surface-muted"}`}><Item aria-hidden="true" className="size-5" /></button></Tooltip>; })}</div> : <p className="px-3 py-8 text-center text-sm text-muted" role="status">{emptyLabel}</p>}
    </Popover.Content></Popover.Portal>
  </Popover.Root>;
}
