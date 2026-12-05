import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";

function joinClasses(...classes) {
  return classes.filter(Boolean).join(" ");
}

export function DropdownMenu({ children, dir, ...props }) {
  return (
    <DropdownMenuPrimitive.Root {...props} dir={dir}>
      {children}
    </DropdownMenuPrimitive.Root>
  );
}

export function DropdownMenuTrigger({ children, ...props }) {
  return (
    <DropdownMenuPrimitive.Trigger asChild {...props}>
      {children}
    </DropdownMenuPrimitive.Trigger>
  );
}

export function DropdownMenuContent({
  align = "end",
  children,
  className,
  dir,
  side = "bottom",
  sideOffset = 8,
  ...props
}) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        {...props}
        align={align}
        className={joinClasses(
          "ui-floating-content z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-44 overflow-y-auto overscroll-contain rounded-md border border-border bg-white p-1.5 text-start shadow-card outline-none",
          className,
        )}
        dir={dir}
        collisionPadding={8}
        side={side}
        sideOffset={sideOffset}
      >
        {children}
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
}

export function DropdownMenuLabel({ children, className, ...props }) {
  return (
    <DropdownMenuPrimitive.Label
      {...props}
      className={joinClasses(
        "px-2 py-1.5 text-xs font-bold tracking-wide text-muted",
        className,
      )}
    >
      {children}
    </DropdownMenuPrimitive.Label>
  );
}

export function DropdownMenuItem({
  children,
  className,
  destructive = false,
  ...props
}) {
  return (
    <DropdownMenuPrimitive.Item
      {...props}
      className={joinClasses(
        "flex cursor-default select-none items-center gap-2 rounded-[0.25rem] px-2.5 py-2 text-sm font-medium outline-none transition",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        destructive
          ? "text-red-700 data-[highlighted]:bg-red-50 data-[highlighted]:text-red-800"
          : "text-ink data-[highlighted]:bg-brand-secondary/10 data-[highlighted]:text-brand-primary",
        className,
      )}
    >
      {children}
    </DropdownMenuPrimitive.Item>
  );
}

export function DropdownMenuSeparator({ className, ...props }) {
  return (
    <DropdownMenuPrimitive.Separator
      {...props}
      className={joinClasses("-mx-1.5 my-1 h-px bg-border", className)}
    />
  );
}
