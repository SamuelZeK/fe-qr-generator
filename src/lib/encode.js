export function buildEncodedString(type, data) {
  switch (type) {
    case "url":
      return data.url || "";
    case "wifi":
      if (!data.ssid) return "";
      return `WIFI:T:${data.security || "WPA"};S:${data.ssid};P:${data.password || ""}${data.hidden ? ";H:true" : ""};;`;
    case "vcard":
      if (!data.firstName && !data.lastName) return "";
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${data.lastName || ""};${data.firstName || ""};;;`,
        `FN:${data.firstName || ""} ${data.lastName || ""}`.trim(),
        data.phone && `TEL:${data.phone}`,
        data.email && `EMAIL:${data.email}`,
        data.company && `ORG:${data.company}`,
        data.title && `TITLE:${data.title}`,
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    case "email":
      if (!data.address) return "";
      return `mailto:${data.address}?subject=${encodeURIComponent(data.subject || "")}&body=${encodeURIComponent(data.body || "")}`;
    case "sms":
      if (!data.phone) return "";
      return `smsto:${data.phone}:${data.message || ""}`;
    case "location":
      if (!data.lat || !data.lng) return "";
      return `geo:${data.lat},${data.lng}`;
    default:
      return "";
  }
}
