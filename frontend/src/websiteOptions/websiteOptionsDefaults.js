import { assetUrl } from "../config/site";

export const defaultWebsiteOptions = Object.freeze({
  showDonateButton: false,
  breadcrumbBackgroundUrl: assetUrl("media/breadcrumb.jpg"),
  contactUsImageUrl: assetUrl("media/contact.png"),
  hasBreadcrumbBackground: false,
  hasContactUsImage: false,
  breadcrumbBackgroundMediaId: null,
  contactUsMediaId: null,
});

export function toWebsiteOptions(data = {}) {
  return {
    showDonateButton: data.show_donate_button === true,
    breadcrumbBackgroundUrl: data.breadcrumb_background_url || defaultWebsiteOptions.breadcrumbBackgroundUrl,
    contactUsImageUrl: data.contact_us_image_url || defaultWebsiteOptions.contactUsImageUrl,
    hasBreadcrumbBackground: Boolean(data.breadcrumb_background_url),
    hasContactUsImage: Boolean(data.contact_us_image_url),
    breadcrumbBackgroundMediaId: data.breadcrumb_background_media_id ?? null,
    contactUsMediaId: data.contact_us_media_id ?? null,
  };
}
