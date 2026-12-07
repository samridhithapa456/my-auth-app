import { createHash, randomBytes } from "node:crypto"

export const KEY_PREFIX = "sk_live_"

export function hashApiKey(key: string) {
  return createHash("sha256").update(key).digest("hex")
}

// The full key is shown once. Only its SHA-256 hash is stored, plus a short
// prefix so people can tell their keys apart in the list.
export function generateApiKey() {
  const key = `${KEY_PREFIX}${randomBytes(24).toString("base64url")}`
  return {
    key,
    prefix: key.slice(0, KEY_PREFIX.length + 6),
    hash: hashApiKey(key),
  }
}
