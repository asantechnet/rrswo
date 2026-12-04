import { forwardRef } from "react";
import Button from "./Button";

const sizes = {
  sm: "size-9",
  md: "size-10",
  lg: "size-10 sm:size-11",
  none: "",
};

const IconButton = forwardRef(function IconButton(
  {
    "aria-label": ariaLabel,
    children,
    className,
    size = "md",
    variant = "outline",
    ...props
  },
  ref,
) {
  if (!ariaLabel) {
    throw new Error("IconButton requires an aria-label.");
  }

  return (
    <Button
      {...props}
      ref={ref}
      aria-label={ariaLabel}
      className={`shrink-0 p-0 ${sizes[size] ?? sizes.md} ${className ?? ""}`}
      size="none"
      variant={variant}
    >
      {children}
    </Button>
  );
});

export default IconButton;
