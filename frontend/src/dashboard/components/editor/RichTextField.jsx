import Field from "../../../components/ui/Field";
import RichTextEditor from "./RichTextEditor";

/** A labelled RichTextEditor with the dashboard's normal help/error treatment. */
export default function RichTextField({
  error,
  helpText,
  label,
  required,
  ...editorProps
}) {
  return (
    <Field
      error={error}
      helpText={helpText}
      id={editorProps.id}
      label={label}
      required={required}
    >
      <RichTextEditor {...editorProps} />
    </Field>
  );
}
