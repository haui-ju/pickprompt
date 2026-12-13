export const openImage = (mime: string, data: string) =>
  window.open(URL.createObjectURL(new Blob([Uint8Array.from(atob(data), char => char.charCodeAt(0))], { type: mime })));
