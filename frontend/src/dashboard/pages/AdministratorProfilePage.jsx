import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Input from "../../components/ui/Input";
import Skeleton from "../../components/ui/Skeleton";
import { useAuth } from "../../auth/authContext";
import {
  changeAdministratorEmail,
  changeAdministratorPassword,
  updateAdministratorProfile,
} from "../../auth/authApi";
import AuthPasswordField from "../../auth/components/AuthPasswordField";
import AdministratorAvatar from "../components/AdministratorAvatar";
import EditorPage from "../components/editor/EditorPage";
import useUnsavedChangesWarning from "../components/editor/useUnsavedChangesWarning";
import EditorSection from "../components/editor/EditorSection";
import FileFieldController from "../components/editor/FileFieldController";
import MediaPickerDialog from "../media/MediaPickerDialog";
import { mediaMessages } from "../media/mediaMessages";

const maxPhotoSizeBytes = 5 * 1024 * 1024;

function emptyPhotoValue() {
  return { file: null, media: null, removeExisting: false };
}

function FieldSkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-3 w-28 lg:h-4" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

function SectionSkeleton({ children, className = "", titleWidth = "w-40" }) {
  return (
    <section
      className={`w-full min-w-0 max-w-full rounded-lg border border-border bg-white p-4 shadow-card sm:p-6 ${className}`}
    >
      <div className="border-b border-border pb-4">
        <Skeleton className={`h-5 ${titleWidth}`} />
        <Skeleton className="mt-2 h-4 w-full max-w-sm" />
      </div>
      <div className="pt-5">{children}</div>
    </section>
  );
}

export function AdministratorProfileLoading() {
  const { t } = useTranslation();

  return (
    <main
      aria-busy="true"
      aria-label={t("dashboard.profile.loading")}
      className="min-h-full w-full overflow-x-hidden bg-surface-muted p-4 lg:p-6"
    >
      <div className="w-full min-w-0 space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <SectionSkeleton className="lg:col-span-8" titleWidth="w-36">
            <div className="space-y-5">
              <div className="flex min-h-28 flex-col gap-4 rounded-md border border-border bg-surface-muted p-4 sm:flex-row sm:items-center">
                <Skeleton className="size-20 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-52" />
                </div>
              </div>
              <div className="grid gap-5 lg:grid-cols-2">
                <FieldSkeleton />
                <FieldSkeleton />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-3 w-24 lg:h-4" />
                <Skeleton className="h-40 w-full rounded-lg" />
              </div>
              <div className="flex justify-end">
                <Skeleton className="h-10 w-30" />
              </div>
            </div>
          </SectionSkeleton>
          <SectionSkeleton className="lg:col-span-4" titleWidth="w-32">
            <div className="space-y-5">
              <FieldSkeleton />
              <FieldSkeleton />
              <div className="flex justify-end">
                <Skeleton className="h-10 w-38" />
              </div>
            </div>
          </SectionSkeleton>
        </div>
        <SectionSkeleton titleWidth="w-32">
          <div className="space-y-5">
            <Skeleton className="h-16 w-full" />
            <div className="grid gap-5 lg:grid-cols-3">
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton />
            </div>
            <div className="flex justify-end">
              <Skeleton className="h-10 w-34" />
            </div>
          </div>
        </SectionSkeleton>
      </div>
    </main>
  );
}

function serverFieldMessage(field, t) {
  const messages = {
    current_password: t("dashboard.profile.validation.currentPasswordInvalid"),
    email: t("dashboard.profile.validation.emailUnavailable"),
    name: t("dashboard.profile.validation.nameRequired"),
    password: t("dashboard.profile.validation.passwordMinimum"),
    password_confirmation: t("dashboard.profile.validation.passwordsMatch"),
    photo: t("dashboard.profile.validation.photoInvalid"),
  };

  return messages[field];
}

function setServerFieldErrors(apiError, setError, t, fields) {
  Object.keys(apiError.errors).forEach((field) => {
    const formField = fields[field];
    if (!formField) return;

    setError(formField, {
      message: serverFieldMessage(field, t),
      type: "server",
    });
  });
}

function ProfileInformationForm({ administrator, className, locale }) {
  const { t } = useTranslation();
  const { getApiError, updateAdministrator } = useAuth();
  const profileSchema = z.object({
    name: z
      .string()
      .trim()
      .min(1, t("dashboard.profile.validation.nameRequired"))
      .max(255),
    photo: z.object({
      file: z.instanceof(File).nullable(),
      media: z.any().nullable(),
      removeExisting: z.boolean(),
    }),
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  const media = mediaMessages[locale] ?? mediaMessages.en;
  const {
    control,
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: {
      name: administrator?.name ?? "",
      photo: emptyPhotoValue(),
    },
    resolver: zodResolver(profileSchema),
  });

  useUnsavedChangesWarning({ isDirty });

  async function onSubmit(values) {
    try {
      const response = await updateAdministratorProfile({
        name: values.name,
        photo: values.photo.file,
        photoMediaId: values.photo.media?.id,
        removePhoto: values.photo.removeExisting,
      });

      updateAdministrator(response.user);
      reset({ name: response.user.name, photo: emptyPhotoValue() });
      toast.success(t("dashboard.profile.profileSaved"));
    } catch (error) {
      const apiError = getApiError(error);
      setServerFieldErrors(apiError, setError, t, {
        name: "name",
        photo: "photo",
        photo_media_id: "photo",
      });
      toast.error(
        apiError.code === "PROFILE_PHOTO_STORAGE_FAILED"
          ? t("dashboard.profile.photoStorageFailed")
          : t("dashboard.profile.saveFailed"),
      );
    }
  }

  return (
    <EditorSection
      className={className}
      description={t("dashboard.profile.profileInformationDescription")}
      title={t("dashboard.profile.profileInformation")}
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-4 rounded-md border border-border bg-surface-muted p-4 sm:flex-row sm:items-center">
          <AdministratorAvatar
            administrator={administrator}
            alt={t("dashboard.profile.avatarAlt", {
              name: administrator?.name ?? "",
            })}
            className="size-20 text-xl"
          />
          <div>
            <p className="font-bold text-ink">{administrator?.name}</p>
            <p className="mt-1 text-sm text-muted">{administrator?.email}</p>
          </div>
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <Field
            error={errors.name?.message}
            label={t("dashboard.profile.name")}
            required
          >
            <Input
              autoComplete="name"
              disabled={isSubmitting}
              placeholder={t("dashboard.profile.namePlaceholder")}
              {...register("name")}
            />
          </Field>
          <Field
            helpText={t("dashboard.profile.currentEmailHelp")}
            label={t("dashboard.profile.currentEmail")}
          >
            <Input readOnly type="email" value={administrator?.email ?? ""} />
          </Field>
        </div>
        <FileFieldController
          accept=".jpg,.jpeg,.png,.webp"
          control={control}
          disabled={isSubmitting}
          existingImageUrl={administrator?.profile_photo_url}
          helpText={t("dashboard.profile.profilePhotoHelp")}
          label={t("dashboard.profile.profilePhoto")}
          maxSizeBytes={maxPhotoSizeBytes}
          messages={t("dashboard.profile.fileField", { returnObjects: true })}
          name="photo"
          chooseMediaLabel={media.select}
          onChooseMedia={() => setPickerOpen(true)}
          previewAreaClassName="h-[14.75rem] lg:h-[17.25rem]"
          previewImageClassName="size-full"
        />
        <div className="flex justify-end">
          <Button
            isLoading={isSubmitting}
            loadingLabel={t("dashboard.profile.savingProfile")}
            type="submit"
          >
            {t("dashboard.profile.saveProfile")}
          </Button>
        </div>
      </form>
      <MediaPickerDialog
        accept=".jpg,.jpeg,.png,.webp"
        dir={locale === "en" ? "ltr" : "rtl"}
        locale={locale}
        maxSizeBytes={maxPhotoSizeBytes}
        onOpenChange={setPickerOpen}
        onSelect={(item) =>
          setValue(
            "photo",
            { file: null, media: item, removeExisting: false },
            { shouldDirty: true, shouldValidate: true },
          )
        }
        open={pickerOpen}
        usable={(item) =>
          ["image/jpeg", "image/png", "image/webp"].includes(item.mime_type) &&
          item.file_size <= maxPhotoSizeBytes
        }
      />
    </EditorSection>
  );
}

function EmailChangeForm({ className, locale }) {
  const { t } = useTranslation();
  const { getApiError } = useAuth();
  const [successMessage, setSuccessMessage] = useState("");
  const emailSchema = z.object({
    email: z
      .string()
      .min(1, t("dashboard.profile.validation.emailRequired"))
      .email(t("dashboard.profile.validation.emailInvalid")),
    currentPassword: z
      .string()
      .min(1, t("dashboard.profile.validation.currentPasswordRequired")),
  });
  const {
    handleSubmit,
    register,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: { currentPassword: "", email: "" },
    resolver: zodResolver(emailSchema),
  });

  useUnsavedChangesWarning({ isDirty });

  async function onSubmit(values) {
    setSuccessMessage("");

    try {
      await changeAdministratorEmail({
        currentPassword: values.currentPassword,
        email: values.email,
        locale,
      });
      reset();
      setSuccessMessage(t("dashboard.profile.emailVerificationSent"));
      toast.success(t("dashboard.profile.emailVerificationSent"));
    } catch (error) {
      const apiError = getApiError(error);
      setServerFieldErrors(apiError, setError, t, {
        current_password: "currentPassword",
        email: "email",
      });
      toast.error(t("dashboard.profile.verificationFailed"));
    }
  }

  return (
    <EditorSection
      className={className}
      description={t("dashboard.profile.emailChangeDescription")}
      title={t("dashboard.profile.emailChange")}
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        {successMessage && (
          <p
            className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950"
            role="status"
          >
            {successMessage}
          </p>
        )}
        <div className="space-y-5">
          <Field
            error={errors.email?.message}
            label={t("dashboard.profile.newEmail")}
            required
          >
            <Input
              autoComplete="email"
              disabled={isSubmitting}
              inputMode="email"
              placeholder={t("dashboard.profile.newEmailPlaceholder")}
              type="email"
              {...register("email")}
            />
          </Field>
          <AuthPasswordField
            autoComplete="current-password"
            disabled={isSubmitting}
            error={errors.currentPassword?.message}
            label={t("dashboard.profile.currentPassword")}
            required
            {...register("currentPassword")}
          />
        </div>
        <div className="flex justify-end">
          <Button
            isLoading={isSubmitting}
            loadingLabel={t("dashboard.profile.sendingVerification")}
            startIcon={<MailCheck className="size-4" />}
            type="submit"
          >
            {t("dashboard.profile.sendVerification")}
          </Button>
        </div>
      </form>
    </EditorSection>
  );
}

function PasswordChangeForm() {
  const { t } = useTranslation();
  const { getApiError, updateAdministrator } = useAuth();
  const passwordSchema = z
    .object({
      confirmation: z
        .string()
        .min(1, t("dashboard.profile.validation.passwordConfirmationRequired")),
      currentPassword: z
        .string()
        .min(1, t("dashboard.profile.validation.currentPasswordRequired")),
      password: z
        .string()
        .min(1, t("dashboard.profile.validation.passwordRequired"))
        .min(8, t("dashboard.profile.validation.passwordMinimum")),
    })
    .refine((values) => values.password === values.confirmation, {
      message: t("dashboard.profile.validation.passwordsMatch"),
      path: ["confirmation"],
    });
  const {
    handleSubmit,
    register,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: { confirmation: "", currentPassword: "", password: "" },
    resolver: zodResolver(passwordSchema),
  });

  useUnsavedChangesWarning({ isDirty });

  async function onSubmit(values) {
    try {
      const response = await changeAdministratorPassword({
        currentPassword: values.currentPassword,
        password: values.password,
        passwordConfirmation: values.confirmation,
      });

      updateAdministrator(response.user);
      reset();
      toast.success(t("dashboard.profile.passwordUpdated"));
    } catch (error) {
      const apiError = getApiError(error);
      setServerFieldErrors(apiError, setError, t, {
        current_password: "currentPassword",
        password: "password",
        password_confirmation: "confirmation",
      });
      toast.error(t("dashboard.profile.saveFailed"));
    }
  }

  return (
    <EditorSection
      description={t("dashboard.profile.passwordChangeDescription")}
      title={t("dashboard.profile.passwordChange")}
    >
      <form className="space-y-5" noValidate onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-5 lg:grid-cols-3">
          <AuthPasswordField
            autoComplete="current-password"
            disabled={isSubmitting}
            error={errors.currentPassword?.message}
            label={t("dashboard.profile.currentPassword")}
            required
            {...register("currentPassword")}
          />
          <AuthPasswordField
            autoComplete="new-password"
            disabled={isSubmitting}
            error={errors.password?.message}
            label={t("dashboard.profile.newPassword")}
            required
            {...register("password")}
          />
          <AuthPasswordField
            autoComplete="new-password"
            disabled={isSubmitting}
            error={errors.confirmation?.message}
            label={t("dashboard.profile.confirmNewPassword")}
            required
            {...register("confirmation")}
          />
        </div>
        <div className="flex justify-end">
          <Button
            isLoading={isSubmitting}
            loadingLabel={t("dashboard.profile.updatingPassword")}
            type="submit"
          >
            {t("dashboard.profile.updatePassword")}
          </Button>
        </div>
      </form>
    </EditorSection>
  );
}

export default function AdministratorProfilePage({ locale }) {
  const { t } = useTranslation();
  const { administrator, refreshAdministrator } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const emailChangeResult = new URLSearchParams(location.search).get(
    "email-change",
  );
  const handledEmailChangeResult = useRef(null);

  useEffect(() => {
    if (!emailChangeResult) return;
    if (handledEmailChangeResult.current === emailChangeResult) return;

    handledEmailChangeResult.current = emailChangeResult;

    if (emailChangeResult === "verified") {
      toast.success(t("dashboard.profile.emailVerified"));
      void refreshAdministrator();
    } else {
      toast.error(t("dashboard.profile.emailVerificationInvalid"));
    }

    navigate(location.pathname, { replace: true });
  }, [emailChangeResult, location.pathname, navigate, refreshAdministrator, t]);

  if (!administrator) return <AdministratorProfileLoading />;

  return (
    <EditorPage>
      <div className="space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <ProfileInformationForm
            administrator={administrator}
            className="lg:col-span-8"
            locale={locale}
          />
          <EmailChangeForm className="lg:col-span-4" locale={locale} />
        </div>
        <PasswordChangeForm />
      </div>
    </EditorPage>
  );
}
