import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MailCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import Button from "../components/ui/Button";
import Checkbox from "../components/ui/Checkbox";
import Field from "../components/ui/Field";
import Input from "../components/ui/Input";
import { localizedPath } from "../lib/localizedPath";
import AuthLayout from "./AuthLayout";
import { useAuth } from "./authContext";
import { requestPasswordReset, resetPassword } from "./authApi";
import { authResponseMessage } from "./authResponseMessages";
import AuthPasswordField from "./components/AuthPasswordField";
import AuthStatus from "./components/AuthStatus";

function authPath(locale, suffix = "") {
  return localizedPath(locale, suffix ? `dashboard/${suffix}` : "dashboard");
}

function assignServerFieldErrors(apiError, setError, t) {
  const fieldMap = {
    email: "email",
    password: "password",
    password_confirmation: "confirmation",
  };

  Object.keys(apiError.errors).forEach((field) => {
    const formField = fieldMap[field];
    if (!formField) return;

    const message =
      formField === "email"
        ? t("auth.common.emailInvalid")
        : formField === "confirmation"
          ? t("auth.common.passwordsMatch")
          : t("auth.common.passwordMinimum");

    setError(formField, { message, type: "server" });
  });
}

function AuthBackLink({ locale }) {
  const { t } = useTranslation();

  return (
    <Link
      className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-primary transition-colors hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
      to={authPath(locale, "login")}
    >
      <ArrowLeft
        aria-hidden="true"
        className="size-4 transition-transform group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5"
      />
      {t("auth.common.backToLogin")}
    </Link>
  );
}

function LoginForm({ locale, onAuthenticated }) {
  const { t } = useTranslation();
  const { getApiError, login } = useAuth();
  const [status, setStatus] = useState(null);
  const schema = z.object({
    email: z
      .string()
      .min(1, t("auth.common.emailRequired"))
      .email(t("auth.common.emailInvalid")),
    password: z.string().min(1, t("auth.common.passwordRequired")),
    remember: z.boolean(),
  });
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "", password: "", remember: false },
    resolver: zodResolver(schema),
  });

  async function onSubmit(values) {
    setStatus(null);

    try {
      await login({ ...values, locale });
      toast.success(t("auth.login.success"));
      onAuthenticated();
    } catch (error) {
      const apiError = getApiError(error);
      assignServerFieldErrors(apiError, setError, t);
      setStatus(authResponseMessage(locale, apiError.code));
    }
  }

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
      {status && (
        <AuthStatus title={status.title} variant={status.variant}>
          {status.description}
        </AuthStatus>
      )}
      <Field
        error={errors.email?.message}
        label={t("auth.common.email")}
        required
      >
        <Input
          autoComplete="email"
          disabled={isSubmitting}
          error={Boolean(errors.email)}
          inputMode="email"
          placeholder={t("auth.common.emailPlaceholder")}
          type="email"
          {...register("email")}
        />
      </Field>
      <AuthPasswordField
        autoComplete="current-password"
        disabled={isSubmitting}
        error={errors.password?.message}
        label={t("auth.common.password")}
        placeholder="••••••••"
        required
        {...register("password")}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm leading-5 text-muted">
          <Checkbox disabled={isSubmitting} {...register("remember")} />
          <span className="font-semibold text-ink">
            {t("auth.login.remember")}
          </span>
        </label>
        <Link
          className="inline-flex min-h-11 items-center text-sm font-bold text-brand-primary transition-colors hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
          to={authPath(locale, "forgot-password")}
        >
          {t("auth.login.forgot")}
        </Link>
      </div>
      <Button
        className="w-full"
        isLoading={isSubmitting}
        loadingLabel={t("auth.login.submitting")}
        type="submit"
      >
        {isSubmitting ? t("auth.login.submitting") : t("auth.login.submit")}
      </Button>
    </form>
  );
}

function ForgotPasswordForm({ locale }) {
  const { t } = useTranslation();
  const { getApiError } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState(null);
  const schema = z.object({
    email: z
      .string()
      .min(1, t("auth.common.emailRequired"))
      .email(t("auth.common.emailInvalid")),
  });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: "" },
    resolver: zodResolver(schema),
  });

  async function onSubmit(values) {
    setStatus(null);

    try {
      await requestPasswordReset({ ...values, locale });
      setSubmitted(true);
    } catch (error) {
      const apiError = getApiError(error);
      assignServerFieldErrors(apiError, setError, t);
      setStatus(authResponseMessage(locale, apiError.code));
    }
  }

  if (submitted) {
    const confirmation = authResponseMessage(
      locale,
      "PASSWORD_RESET_LINK_SENT",
    );

    return (
      <div className="space-y-6">
        <AuthStatus title={confirmation.title} variant={confirmation.variant}>
          {confirmation.description}
        </AuthStatus>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            onClick={() => {
              reset();
              setSubmitted(false);
            }}
            variant="outline"
          >
            {t("auth.forgot.tryAnother")}
          </Button>
          <AuthBackLink locale={locale} />
        </div>
      </div>
    );
  }

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
      {status && (
        <AuthStatus title={status.title} variant={status.variant}>
          {status.description}
        </AuthStatus>
      )}
      <Field
        error={errors.email?.message}
        label={t("auth.common.email")}
        required
      >
        <Input
          autoComplete="email"
          disabled={isSubmitting}
          error={Boolean(errors.email)}
          inputMode="email"
          placeholder={t("auth.common.emailPlaceholder")}
          type="email"
          {...register("email")}
        />
      </Field>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <AuthBackLink locale={locale} />
        <Button
          isLoading={isSubmitting}
          loadingLabel={t("auth.forgot.submitting")}
          type="submit"
        >
          {isSubmitting ? t("auth.forgot.submitting") : t("auth.forgot.submit")}
        </Button>
      </div>
    </form>
  );
}

function ResetPasswordForm({ email, locale, onSuccess, token }) {
  const { t } = useTranslation();
  const { getApiError } = useAuth();
  const [status, setStatus] = useState(null);
  const schema = z
    .object({
      password: z
        .string()
        .min(1, t("auth.common.passwordRequired"))
        .min(8, t("auth.common.passwordMinimum")),
      confirmation: z.string().min(1, t("auth.common.confirmRequired")),
    })
    .refine((value) => value.password === value.confirmation, {
      message: t("auth.common.passwordsMatch"),
      path: ["confirmation"],
    });
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { password: "", confirmation: "" },
    resolver: zodResolver(schema),
  });

  async function onSubmit(values) {
    setStatus(null);

    try {
      await resetPassword({
        email,
        locale,
        password: values.password,
        passwordConfirmation: values.confirmation,
        token,
      });
      onSuccess();
    } catch (error) {
      const apiError = getApiError(error);
      assignServerFieldErrors(apiError, setError, t);
      setStatus(authResponseMessage(locale, apiError.code));
    }
  }

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
      {status && (
        <AuthStatus title={status.title} variant={status.variant}>
          {status.description}
        </AuthStatus>
      )}
      <AuthPasswordField
        autoComplete="new-password"
        disabled={isSubmitting}
        error={errors.password?.message}
        label={t("auth.common.newPassword")}
        placeholder="••••••••"
        required
        {...register("password")}
      />
      <AuthPasswordField
        autoComplete="new-password"
        disabled={isSubmitting}
        error={errors.confirmation?.message}
        label={t("auth.common.confirmPassword")}
        placeholder="••••••••"
        required
        {...register("confirmation")}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <AuthBackLink locale={locale} />
        <Button
          isLoading={isSubmitting}
          loadingLabel={t("auth.reset.submitting")}
          type="submit"
        >
          {isSubmitting ? t("auth.reset.submitting") : t("auth.reset.submit")}
        </Button>
      </div>
    </form>
  );
}

function ResetState({ locale, state }) {
  const { t } = useTranslation();
  const message = authResponseMessage(locale, state);
  const isSuccess = state === "PASSWORD_RESET";

  return (
    <div className="space-y-6">
      <AuthStatus title={message.title} variant={message.variant}>
        {message.description}
      </AuthStatus>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {!isSuccess && (
          <Link
            className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand-primary transition-colors hover:text-brand-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-secondary focus-visible:ring-offset-2"
            to={authPath(locale, "forgot-password")}
          >
            <MailCheck aria-hidden="true" className="size-4" />
            {t("auth.common.requestNewLink")}
          </Link>
        )}
        <AuthBackLink locale={locale} />
      </div>
    </div>
  );
}

export default function AuthPages({ locale, route }) {
  const { t } = useTranslation();
  const { search, state } = useLocation();
  const navigate = useNavigate();
  const [resetState, setResetState] = useState(null);
  const email = new URLSearchParams(search).get("email") ?? "";
  const intendedPath = state?.from?.pathname;

  const completeLogin = () => {
    const fallback = authPath(locale, "");
    const isSafeDashboardPath = intendedPath?.startsWith(authPath(locale, ""));

    navigate(isSafeDashboardPath ? intendedPath : fallback, { replace: true });
  };

  const page =
    route.page === "forgot"
      ? {
          title: t("auth.forgot.title"),
          content: <ForgotPasswordForm locale={locale} />,
        }
      : route.page === "reset"
        ? {
            title: t("auth.reset.title"),
            content: resetState ? (
              <ResetState locale={locale} state={resetState} />
            ) : !route.token || !email ? (
              <ResetState locale={locale} state="MISSING_RESET_LINK" />
            ) : (
              <ResetPasswordForm
                email={email}
                locale={locale}
                onSuccess={() => setResetState("PASSWORD_RESET")}
                token={route.token}
              />
            ),
          }
        : {
            title: t("auth.login.title"),
            content: (
              <LoginForm locale={locale} onAuthenticated={completeLogin} />
            ),
          };

  return (
    <AuthLayout {...page} locale={locale}>
      {page.content}
    </AuthLayout>
  );
}
