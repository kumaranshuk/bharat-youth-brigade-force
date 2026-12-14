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

/** Upload bytes to R2 and return the public URL. Throws if R2 isn't configured. */
export async function uploadToR2(
  key: string,
  body: ArrayBuffer | Uint8Array,
  contentType: string,
): Promise<string> {
  if (!isR2Configured()) {
    throw new Error("R2 is not configured.");
  }
  const client = new AwsClient({
    accessKeyId: r2.accessKeyId!,
    secretAccessKey: r2.secretAccessKey!,
    region: "auto",
    service: "s3",
  });
  const url = `${r2.endpoint!.replace(/\/$/, "")}/${r2.bucket}/${key.replace(/^\//, "")}`;
  const res = await client.fetch(url, {
    method: "PUT",
    body: body as BodyInit,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`R2 upload failed (${res.status}): ${text.slice(0, 200)}`);
  }
  return r2PublicUrl(key);
}
