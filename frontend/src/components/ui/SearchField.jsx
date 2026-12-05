import { forwardRef, useId } from "react";
import { Search, X } from "lucide-react";
import IconButton from "./IconButton";
import Input from "./Input";

/**
 * Controlled query input. The feature owns the query state and decides when
 * that query filters local data or is sent to an API.
 */
const SearchField = forwardRef(function SearchField(
  {
    className,
    clearLabel,
    dir,
    disabled = false,
    id,
    label,
    onClear,
    onChange,
    placeholder,
    value,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? `search-${generatedId}`;
  const canClear = Boolean(onClear) && String(value ?? "").length > 0;

  return (
    <div className={`relative ${className ?? ""}`} dir={dir}>
      <label className="sr-only" htmlFor={inputId}>
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
      <Input
        {...props}
        ref={ref}
        className={`ps-10 ${canClear ? "pe-12" : ""} ${props.className ?? ""}`}
        disabled={disabled}
        id={inputId}
        inputMode="search"
        onChange={onChange}
        placeholder={placeholder}
        role="searchbox"
        type="text"
        value={value}
      />
      {canClear && (
        <IconButton
          aria-label={clearLabel}
          className="absolute end-1 top-1/2 -translate-y-1/2"
          disabled={disabled}
          onClick={onClear}
          size="sm"
          type="button"
          variant="unstyled"
        >
          <X aria-hidden="true" className="size-4" />
        </IconButton>
      )}
    </div>
  );
});

export default SearchField;
