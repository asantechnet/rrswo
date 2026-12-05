import Skeleton from "../components/ui/Skeleton";
import { useTranslation } from "react-i18next";
import AuthLayout from "./AuthLayout";

function FieldSkeleton() {
  return (
    <div>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-2 h-10 w-full" />
    </div>
  );
}

function ActionSkeleton({ form }) {
  if (form === "login") {
    return (
      <>
        <div className="flex min-h-11 items-center justify-between gap-3">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-5 w-28" />
        </div>
        <Skeleton className="h-11 w-full" />
      </>
    );
  }

  return (
    <div className="flex min-h-11 items-center justify-between gap-3">
      <Skeleton className="h-5 w-28" />
      <Skeleton className="h-11 w-36" />
    </div>
  );
}

/** Matches the spacing and card dimensions of the corresponding auth form. */
export default function AuthPageSkeleton({ form = "login", locale }) {
  const { t } = useTranslation();
  const fieldCount = form === "forgot" ? 1 : 2;

  return (
    <AuthLayout
      locale={locale}
      title={<Skeleton className="mx-auto h-6 w-44 sm:w-52" />}
    >
      <div
        aria-busy="true"
        aria-label={t("auth.common.loading")}
        className="space-y-5"
      >
        {Array.from({ length: fieldCount }, (_, index) => (
          <FieldSkeleton key={index} />
        ))}
        <ActionSkeleton form={form} />
      </div>
    </AuthLayout>
  );
}
