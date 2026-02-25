
export function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = (crypto.getRandomValues(new Uint8Array(1))[0] & 15) >> (char === 'x' ? 0 : 3);
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}
