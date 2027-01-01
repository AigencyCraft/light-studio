// Form tracking helper for Light Studio Raipur enquiry form.
// Sends the enquiry to the CRM on submit. Rejects if the CRM doesn't accept it, so the form
// can tell the visitor instead of silently losing the enquiry.

type StandardTrackingFieldKey = string;
type RegisteredCustomFieldId = string;
type TrackingCustomField = { value?: unknown; label: string };
type TrackingFileField = { file?: File; label: string };
type TrackingImageDataField = { dataUrl?: string; label: string };

// HighLevel sub-account: "Light Studio" (Settings → External Tracking). All IDs belong to it.
const TRACKING_ID = "tk_e630c39660924c95a9aa961ea250c8f5";
const LOCATION_ID = "brAZMzHZ9nS0RXR9qpKO";
const PROJECT_ID = "1794646108292318410";
const PRODUCT_INTEREST_FIELD_ID = "6jql1pRkZdgckAQ08ZR7";
const MESSAGE_FIELD_ID = "vygH2iP29PlzCMAbUlDb";

const postTrackingEvent = async (
  trackingPayload: Record<string, unknown> & {
    formData: Record<StandardTrackingFieldKey, unknown>;
    formLabels: Record<StandardTrackingFieldKey, string>;
  },
  options: {
    customFields?: Record<RegisteredCustomFieldId, TrackingCustomField>;
    fileFields?: Record<RegisteredCustomFieldId, TrackingFileField>;
    imageDataFields?: Record<RegisteredCustomFieldId, TrackingImageDataField>;
  } = {},
) => {
  const { customFields = {}, fileFields = {}, imageDataFields = {} } = options;
  const eventPayload = {
    ...trackingPayload,
    formData: { ...trackingPayload.formData },
    formLabels: { ...trackingPayload.formLabels },
  };
  const body = new FormData();

  for (const [key, field] of Object.entries(customFields)) {
    if (field.value === undefined) continue;
    eventPayload.formData[key] = field.value;
    eventPayload.formLabels[key] = field.label;
  }

  for (const [key, field] of Object.entries(imageDataFields)) {
    const dataUrl = field.dataUrl;
    if (!dataUrl) continue;
    if (!dataUrl.startsWith("data:image/")) {
      throw new Error("Image data field must be a data:image/* base64 string");
    }
    eventPayload.formData[key] = dataUrl;
    eventPayload.formLabels[key] = field.label;
  }

  for (const [key, field] of Object.entries(fileFields)) {
    const file = field.file;
    if (!file) continue;
    if (file.size > 50 * 1024 * 1024) {
      throw new Error("File must be 50 MB or smaller");
    }
    eventPayload.formData[key] = {
      filename: file.name,
      size: file.size,
      type: file.type || "application/octet-stream",
    };
    eventPayload.formLabels[key] = field.label;
    body.append(key, file, file.name);
  }

  for (const key of Object.keys(eventPayload.formData)) {
    eventPayload.formLabels[key] ||= key;
  }

  body.append("event", JSON.stringify(eventPayload));

  const response = await fetch("https://backend.leadconnectorhq.com/external-tracking/events", {
    method: "POST",
    headers: {
      version: "2021-07-28",
    },
    body,
  });
  if (!response.ok) throw new Error(`Enquiry was not accepted (${response.status})`);
};

const getTrackingSessionId = () => {
  try {
    const sid = document.cookie.match(/(?:^|;\s*)__vibe_sid=([0-9a-f-]{36})(?:;|$)/)?.[1];
    if (sid) return sid;
  } catch {
    // Cookie access can throw (e.g. sandboxed iframes); fall back to a fresh ID below.
  }
  return crypto.randomUUID();
};

export type EnquiryData = {
  name: string;
  phone: string;
  email: string;
  productInterest: string;
  message?: string;
};

export async function trackEnquiry(data: EnquiryData) {
  const trackingPayload = {
    type: "external_form_submission",
    timestamp: Date.now(),
    formId: "light-studio-enquiry",
    formData: {
      first_name: data.name,
      phone: data.phone,
      // HighLevel needs an email to create or match a contact.
      email: data.email,
    },
    formLabels: {
      first_name: "Name",
      phone: "Phone",
      email: "Email",
    },
    url: window.location.href,
    title: document.title,
    path: window.location.pathname,
    userAgent: navigator.userAgent,
    trackingId: TRACKING_ID,
    locationId: LOCATION_ID,
    projectId: PROJECT_ID,
    sessionId: getTrackingSessionId(),
    properties: {
      deviceType: /Mobile|Android|iPhone/i.test(navigator.userAgent) ? "mobile" : "desktop",
      source: "ai_studio",
      projectId: PROJECT_ID,
      formName: "Light Studio Enquiry",
    },
  };

  await postTrackingEvent(trackingPayload, {
    customFields: {
      [PRODUCT_INTEREST_FIELD_ID]: {
        value: data.productInterest,
        label: "Product Interest",
      },
      // Left out when empty, so a repeat enquiry does not blank an earlier message.
      [MESSAGE_FIELD_ID]: { value: data.message, label: "Message" },
    },
  });
}
