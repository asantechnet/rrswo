import { Controller } from "react-hook-form";
import FileField from "./FileField";

/** React Hook Form adapter for FileField's parent-owned File value contract. */
export default function FileFieldController({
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
        <FileField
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
