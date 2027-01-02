/*
 * Git object IDs, computed the way Git does it: the SHA-1 of a header and the content.
 * The IDs in the lab are therefore the IDs that real Git gives to the same files.
 */

export type Files = Readonly<Record<string, string>>;

const encoder = new TextEncoder();

function sha1(data: Uint8Array): string {
  const length = data.length;
  const padded = new Uint8Array((((length + 8) >> 6) + 1) << 6);
  padded.set(data);
  padded[length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 4, length * 8);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w = new Uint32Array(80);
  const rotate = (x: number, n: number) => (x << n) | (x >>> (32 - n));
  for (let block = 0; block < padded.length; block += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(block + i * 4);
    for (let i = 16; i < 80; i++) w[i] = rotate(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let [a, b, c, d, e] = h;
    for (let i = 0; i < 80; i++) {
      const [f, k] =
        i < 20
          ? [(b & c) | (~b & d), 0x5a827999]
          : i < 40
            ? [b ^ c ^ d, 0x6ed9eba1]
            : i < 60
              ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc]
              : [b ^ c ^ d, 0xca62c1d6];
      const next = (rotate(a, 5) + f + e + k + w[i]) | 0;
      [e, d, c, b, a] = [d, c, rotate(b, 30), a, next];
    }
    [a, b, c, d, e].forEach((value, i) => (h[i] = (h[i] + value) | 0));
  }
  return h.map((value) => (value >>> 0).toString(16).padStart(8, "0")).join("");
}

function objectId(type: string, body: Uint8Array): string {
  const header = encoder.encode(`${type} ${body.length}\0`);
  const data = new Uint8Array(header.length + body.length);
  data.set(header);
  data.set(body, header.length);
  return sha1(data);
}

export const blobId = (content: string) => objectId("blob", encoder.encode(content));

/** Git orders names by byte. The lab has no folders, so one tree holds every file. */
export const sortedNames = (files: Files) =>
  Object.keys(files).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

export function treeId(files: Files): string {
  const bytes: number[] = [];
  for (const name of sortedNames(files)) {
    bytes.push(...encoder.encode(`100644 ${name}\0`));
    const id = blobId(files[name]);
    for (let i = 0; i < 40; i += 2) bytes.push(parseInt(id.slice(i, i + 2), 16));
  }
  return objectId("tree", Uint8Array.from(bytes));
}

export const AUTHOR = "Learner <learner@example.com>";

export function commitId(files: Files, parent: string | null, message: string, time: number) {
  const lines = [
    `tree ${treeId(files)}`,
    ...(parent ? [`parent ${parent}`] : []),
    `author ${AUTHOR} ${time} +0000`,
    `committer ${AUTHOR} ${time} +0000`,
    "",
    `${message}\n`,
  ];
  return objectId("commit", encoder.encode(lines.join("\n")));
}
