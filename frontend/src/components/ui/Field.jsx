import { Children, cloneElement, isValidElement, useId } from "react";

function appendDescribedBy(currentValue, nextValue) {
  return [currentValue, nextValue].filter(Boolean).join(" ");
}

export default function Field({
  children,
  error,
  helpText,
  helpTextSize,
  id,
  label,
  required = false,
}) {
  const generatedId = useId();
  const fieldId = id ?? `field-${generatedId}`;
  const helpId = helpText ? `${fieldId}-help` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [helpId, errorId].filter(Boolean).join(" ") || undefined;
  const child = Children.only(children);
  const controlId = isValidElement(child)
    ? (child.props.id ?? fieldId)
    : fieldId;
  const isGroup = isValidElement(child) && child.type?.isFieldGroup;
  const labelId = isGroup ? `${fieldId}-label` : undefined;

  const control = isValidElement(child)
    ? cloneElement(child, {
        id: child.props.id ?? fieldId,
        ...(isGroup ? { labelId } : {}),
        "aria-describedby": appendDescribedBy(
          child.props["aria-describedby"],
          describedBy,
        ),
        "aria-invalid": error ? true : child.props["aria-invalid"],
        required: required || child.props.required,
      })
    : child;

  return (
    <div className="space-y-2">
      <label
        className="block text-xs font-bold text-ink"
        {...(isGroup ? { id: labelId } : { htmlFor: controlId })}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ms-1 inline-block font-sans text-[0.875em] leading-none text-red-600">
            *
          </span>
        )}
      </label>
      {control}
      {helpText && (
        <p className={`field-help ${helpTextSize === "counter" ? "text-[0.6875rem] md:text-xs" : "text-xs"} leading-5 text-slate-400`} id={helpId}>
          {helpText}
        </p>
      )}
      {error && (
        <p
          className="text-xs font-medium text-red-600"
          id={errorId}
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
