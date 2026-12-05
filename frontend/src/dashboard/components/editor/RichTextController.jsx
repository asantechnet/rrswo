import { Controller } from "react-hook-form";
import RichTextField from "./RichTextField";

/** React Hook Form adapter for a JSON-valued RichTextField. */
export default function RichTextController({
  control,
  name,
  rules,
  ...fieldProps
}) {
  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field, fieldState }) => (
        <RichTextField
          {...fieldProps}
          error={fieldState.error?.message ?? fieldProps.error}
          onBlur={field.onBlur}
          onChange={field.onChange}
          value={field.value}
        />
      )}
    />
  );
}
