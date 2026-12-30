/**
 * Format invitation dates and times in Pakistan Standard Time.
 */
export const formatEventDate = (
  isoString,
  format = "full",
  isPakistanTime = false,
) => {
  if (!isoString) return "";

  const date =
    isPakistanTime && !isoString.endsWith("Z")
      ? new Date(`${isoString}Z`)
      : new Date(isoString);

  const formats = {
    full: {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "Asia/Karachi",
    },
    short: {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Karachi",
    },
    time: {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Karachi",
    },
  };

  return format === "time"
    ? date.toLocaleTimeString("en-PK", formats[format])
    : date.toLocaleDateString("en-PK", formats[format]);
};
