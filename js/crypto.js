/* Locks and unlocks the ticket link. Used by the site and by tools/encrypt.html. */
window.GiftCrypto = (() => {
  const ITERATIONS = 600000;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  // The code is a date: only its digits count, so 1.2.2020 typed as 01022020 or 01.02.2020 match.
  const normalise = (code) => code.replace(/\D/g, "");

  async function key(code, salt, iterations) {
    const base = await crypto.subtle.importKey("raw", enc.encode(normalise(code)), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations },
      base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function encrypt(payload, code) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await key(code, salt, ITERATIONS);
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, enc.encode(JSON.stringify(payload)));
    return ["v1", ITERATIONS, b64(salt), b64(iv), b64(data)].join(".");
  }
  /* Returns the payload, or null when the code is wrong. */
  async function decrypt(text, code) {
    const [v, iterations, salt, iv, data] = String(text).trim().replace(/^"|"$/g, "").split(".");
    if (v !== "v1" || !data) throw new Error("Unreadable ticket text");
    const k = await key(code, unb64(salt), Number(iterations));
    try {
      return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, k, unb64(data))));
    } catch { return null; }
  }
  return { encrypt, decrypt, normalise };
})();
