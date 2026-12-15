import "server-only";
import { AwsClient } from "aws4fetch";

// Cloudflare R2 (S3-compatible) upload via aws4fetch — no heavy AWS SDK.
// Configured entirely by environment variables; when unset, uploads are
// disabled and the admin UI falls back to "paste a URL" instead.

export const r2 = {
  endpoint: process.env.CLOUDFLARE_R2_ENDPOINT, // https://<accountid>.r2.cloudflarestorage.com
  accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
  secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
  bucket: process.env.CLOUDFLARE_R2_BUCKET,
  publicBase: process.env.CLOUDFLARE_R2_PUBLIC_BASE, // https://pub-xxxx.r2.dev or custom CDN domain
};

export function isR2Configured() {
  return Boolean(
    r2.endpoint && r2.accessKeyId && r2.secretAccessKey && r2.bucket && r2.publicBase,
  );
}

export function r2PublicUrl(key: string) {
  const base = (r2.publicBase || "").replace(/\/$/, "");
  return `${base}/${key.replace(/^\//, "")}`;
}

/**
 * Upload bytes to R2 and return the public URL. Throws if R2 isn't configured.
 *
 * R2 rejects PUTs sent with chunked transfer-encoding ("411 MissingContentLength").
 * aws4fetch's own fetch wrapper streams the body, which triggers that. So we instead
 * PRESIGN the URL (signature in the query string) and send it with a plain fetch
 * passing a fixed-length Uint8Array body — the runtime then sets Content-Length.
 */
export async function uploadToR2(
  key: string,
  body: ArrayBuffer | Uint8Array,
  contentType: string,
): Promise<string> {
  if (!isR2Configured()) {
    throw new Error("R2 is not configured.");
  }

  const bytes = body instanceof Uint8Array ? body : new Uint8Array(body);

  const client = new AwsClient({
    accessKeyId: r2.accessKeyId!,
    secretAccessKey: r2.secretAccessKey!,
    region: "auto",
    service: "s3",
  });

  const objectUrl = `${r2.endpoint!.replace(/\/$/, "")}/${r2.bucket}/${key.replace(/^\//, "")}`;

  // Presign the PUT (signQuery => signature travels in the query string, so the
  // actual request carries no signed headers that must match).
  const signed = await client.sign(objectUrl, {
    method: "PUT",
    aws: { signQuery: true },
  });

  const res = await fetch(signed.url, {
    method: "PUT",
    body: bytes as unknown as BodyInit,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(bytes.byteLength),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`R2 upload failed (${res.status}): ${text.slice(0, 200)}`);
  }
  return r2PublicUrl(key);
}
