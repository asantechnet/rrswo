import { forwardRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import Field from "../../components/ui/Field";
import IconButton from "../../components/ui/IconButton";
import Input from "../../components/ui/Input";

const PasswordControl = forwardRef(function PasswordControl(
  { labelId, ...props },
  ref,
) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div aria-labelledby={labelId} className="relative" role="group">
      <Input
        {...props}
        ref={ref}
        autoCapitalize="none"
        autoCorrect="off"
        className="pe-12"
        type={isVisible ? "text" : "password"}
      />
      <IconButton
        aria-label={t(
          `auth.common.${isVisible ? "hidePassword" : "showPassword"}`,
        )}
        className="absolute end-1.5 top-1/2 grid -translate-y-1/2 place-items-center text-muted hover:bg-brand-secondary/10 hover:text-brand-primary"
        onClick={() => setIsVisible((visible) => !visible)}
        size="sm"
        type="button"
        variant="unstyled"
      >
        {isVisible ? (
          <EyeOff aria-hidden="true" className="block size-4" />
        ) : (
          <Eye aria-hidden="true" className="block size-4" />
        )}
      </IconButton>
    </div>
  );
});

PasswordControl.isFieldGroup = true;

const AuthPasswordField = forwardRef(function AuthPasswordField(
  { error, label, required = false, ...props },
  ref,
) {
  return (
    <Field error={error} label={label} required={required}>
      <PasswordControl {...props} ref={ref} />
    </Field>
  );
});

export default AuthPasswordField;
