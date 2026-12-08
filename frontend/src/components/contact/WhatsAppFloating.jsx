import { FaWhatsapp } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { phoneDigits, useFooterSettings } from "../../content/footerSettingsContext";

export default function WhatsAppFloating() {
  const { t } = useTranslation();
  const { settings, status } = useFooterSettings();
  if (status !== "ready" || !settings?.whatsapp_phone) return null;
  const href = `https://wa.me/${phoneDigits(settings.whatsapp_phone)}?text=${encodeURIComponent(t("contact.whatsappQuickMessage"))}`;

  return <div className="fixed bottom-6 end-5 z-50 lg:bottom-8 lg:end-8">
    <span className="absolute inset-0 animate-ping rounded-full bg-[#25d366] opacity-35 motion-reduce:hidden" />
    <a href={href} target="_blank" rel="noreferrer" aria-label={t("contact.whatsappFloatingLabel")} className="relative flex size-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition hover:bg-[#20b956] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#25d366]/30"><FaWhatsapp className="size-7" aria-hidden="true" /></a>
  </div>;
}
