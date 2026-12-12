// =====================================================================
// CIFRADO AUTENTICADO SIN SERVIDOR (PBKDF2-HMAC-SHA256 + CTR + HMAC)
// Funciona en HTTPS, local (file://) y sin cobertura (100% offline).
// =====================================================================
const VaultCrypto = (() => {
  const K = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
  ]);

  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

  function sha256(bytes) {
    const len = bytes.length;
    const bitLenHi = Math.floor((len * 8) / 0x100000000);
    const bitLenLo = (len * 8) >>> 0;
    const paddedLen = Math.ceil((len + 9) / 64) * 64;
    const msg = new Uint8Array(paddedLen);
    msg.set(bytes);
    msg[len] = 0x80;
    const view = new DataView(msg.buffer);
    view.setUint32(paddedLen - 8, bitLenHi, false);
    view.setUint32(paddedLen - 4, bitLenLo, false);

    let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
    let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
    const w = new Uint32Array(64);

    for (let i = 0; i < paddedLen; i += 64) {
      for (let j = 0; j < 16; j++) w[j] = view.getUint32(i + j * 4, false);
      for (let j = 16; j < 64; j++) {
        const s0 = rotr(w[j - 15], 7) ^ rotr(w[j - 15], 18) ^ (w[j - 15] >>> 3);
        const s1 = rotr(w[j - 2], 17) ^ rotr(w[j - 2], 19) ^ (w[j - 2] >>> 10);
        w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
      }
      let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
      for (let j = 0; j < 64; j++) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[j] + w[j]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + maj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0;
        d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
    }

    const out = new Uint8Array(32);
    const ov = new DataView(out.buffer);
    [h0, h1, h2, h3, h4, h5, h6, h7].forEach((val, idx) => ov.setUint32(idx * 4, val, false));
    return out;
  }

  function hmacSha256(keyBytes, dataBytes) {
    let k = keyBytes.length > 64 ? sha256(keyBytes) : keyBytes;
    const ipad = new Uint8Array(64);
    const opad = new Uint8Array(64);
    for (let i = 0; i < 64; i++) {
      const kb = i < k.length ? k[i] : 0;
      ipad[i] = kb ^ 0x36;
      opad[i] = kb ^ 0x5c;
    }
    const inner = new Uint8Array(64 + dataBytes.length);
    inner.set(ipad); inner.set(dataBytes, 64);
    const innerHash = sha256(inner);
    const outer = new Uint8Array(64 + 32);
    outer.set(opad); outer.set(innerHash, 64);
    return sha256(outer);
  }

  function pbkdf2(passBytes, saltBytes, iterations, keyLen) {
    const blocks = Math.ceil(keyLen / 32);
    const out = new Uint8Array(blocks * 32);
    for (let b = 1; b <= blocks; b++) {
      const sb = new Uint8Array(saltBytes.length + 4);
      sb.set(saltBytes);
      sb[saltBytes.length] = (b >>> 24) & 0xff;
      sb[saltBytes.length + 1] = (b >>> 16) & 0xff;
      sb[saltBytes.length + 2] = (b >>> 8) & 0xff;
      sb[saltBytes.length + 3] = b & 0xff;
      let u = hmacSha256(passBytes, sb);
      const t = new Uint8Array(u);
      for (let i = 1; i < iterations; i++) {
        u = hmacSha256(passBytes, u);
        for (let j = 0; j < 32; j++) t[j] ^= u[j];
      }
      out.set(t, (b - 1) * 32);
    }
    return out.slice(0, keyLen);
  }

  function xorStream(keyEnc, nonce, inputBytes) {
    const out = new Uint8Array(inputBytes.length);
    const blocks = Math.ceil(inputBytes.length / 32);
    const counterInput = new Uint8Array(nonce.length + 4);
    counterInput.set(nonce);
    for (let b = 0; b < blocks; b++) {
      counterInput[nonce.length] = (b >>> 24) & 0xff;
      counterInput[nonce.length + 1] = (b >>> 16) & 0xff;
      counterInput[nonce.length + 2] = (b >>> 8) & 0xff;
      counterInput[nonce.length + 3] = b & 0xff;
      const ks = hmacSha256(keyEnc, counterInput);
      const offset = b * 32;
      const limit = Math.min(32, inputBytes.length - offset);
      for (let i = 0; i < limit; i++) out[offset + i] = inputBytes[offset + i] ^ ks[i];
    }
    return out;
  }

  function toUtf8(str) {
    return new TextEncoder().encode(str);
  }
  function fromUtf8(bytes) {
    return new TextDecoder().decode(bytes);
  }

  function toBase64(bytes) {
    if (typeof Buffer !== 'undefined') return Buffer.from(bytes).toString('base64');
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function fromBase64(b64) {
    if (typeof Buffer !== 'undefined') return new Uint8Array(Buffer.from(b64, 'base64'));
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function randomBytes(n) {
    const out = new Uint8Array(n);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(out);
    } else if (typeof require !== 'undefined') {
      const buf = require('crypto').randomBytes(n);
      out.set(buf);
    } else {
      for (let i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 256);
    }
    return out;
  }

  function equalConst(a, b) {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
  }

  function encryptJSON(obj, password, iterations = 12000) {
    const salt = randomBytes(16);
    const nonce = randomBytes(16);
    const keyMaterial = pbkdf2(toUtf8(String(password).trim()), salt, iterations, 64);
    const keyEnc = keyMaterial.slice(0, 32);
    const keyMac = keyMaterial.slice(32, 64);

    const plain = toUtf8(JSON.stringify(obj));
    const cipher = xorStream(keyEnc, nonce, plain);

    const macInput = new Uint8Array(salt.length + nonce.length + cipher.length);
    macInput.set(salt, 0);
    macInput.set(nonce, salt.length);
    macInput.set(cipher, salt.length + nonce.length);
    const mac = hmacSha256(keyMac, macInput);

    return {
      v: 1,
      iter: iterations,
      salt: toBase64(salt),
      nonce: toBase64(nonce),
      mac: toBase64(mac),
      data: toBase64(cipher)
    };
  }

  function decryptJSON(vault, password) {
    try {
      const salt = fromBase64(vault.salt);
      const nonce = fromBase64(vault.nonce);
      const expectedMac = fromBase64(vault.mac);
      const cipher = fromBase64(vault.data);

      const keyMaterial = pbkdf2(toUtf8(String(password).trim()), salt, vault.iter || 12000, 64);
      const keyEnc = keyMaterial.slice(0, 32);
      const keyMac = keyMaterial.slice(32, 64);

      const macInput = new Uint8Array(salt.length + nonce.length + cipher.length);
      macInput.set(salt, 0);
      macInput.set(nonce, salt.length);
      macInput.set(cipher, salt.length + nonce.length);
      const actualMac = hmacSha256(keyMac, macInput);

      if (!equalConst(expectedMac, actualMac)) return null;

      const plain = xorStream(keyEnc, nonce, cipher);
      return JSON.parse(fromUtf8(plain));
    } catch (e) {
      return null;
    }
  }

  return { encryptJSON, decryptJSON };
})();
