export const isoDateStamp = (): string => new Date().toISOString().slice(0, 10);

/** Lower-case slug for a filename, with a fallback when nothing remains. */
export const slugifyFilename = (
  value: string,
  fallback = "scenario",
): string => {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || fallback;
};

/** Trigger a download of a string or Blob from the browser. */
export const downloadFile = (
  filename: string,
  content: string | Blob,
  mime?: string,
): void => {
  const blob =
    typeof content === "string" ? new Blob([content], { type: mime }) : content;
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};
