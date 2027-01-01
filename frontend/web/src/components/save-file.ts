/** Save something the browser has made as a file on the reader's computer. */

/** How long the browser may take to start reading the file, in milliseconds. */
const READ_WITHIN = 60_000;

/**
 * Let the browser save a text as a file, as it does with any download. The
 * text never leaves the browser, so nothing is sent to the server or a device.
 */
export function saveFile(name: string, type: string, text: string): void {
  const address = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(address), READ_WITHIN);
}
