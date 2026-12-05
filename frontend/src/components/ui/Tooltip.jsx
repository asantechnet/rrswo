import { Tooltip as TooltipPrimitive } from "radix-ui";

/** A small, shared tooltip for icon-only controls and collapsed navigation. */
export default function Tooltip({ children, content, side = "top" }) {
  if (!content) return children;

  return (
    <TooltipPrimitive.Provider delayDuration={350}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            className="z-[70] max-w-56 break-words [overflow-wrap:anywhere] rounded-md bg-ink px-2.5 py-1.5 text-xs font-semibold leading-4 text-white shadow-lg data-[state=delayed-open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=delayed-open]:fade-in-0 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1"
            side={side}
            collisionPadding={8}
            sideOffset={8}
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-ink" height={5} width={9} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
