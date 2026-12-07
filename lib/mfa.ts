import * as OTPAuth from "otpauth"
import QRCode from "qrcode"
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

const ISSUER = "My Auth App"
const COOKIE_NAME = "mfa_ok"
const SESSION_HOURS = 12

export function newSecret() {
  return new OTPAuth.Secret({ size: 20 }).base32
}

function makeTotp(secretBase32: string, label: string) {
  return new OTPAuth.TOTP({
    issuer: ISSUER,
    label,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  })
}

export function verifyTotp(secretBase32: string, token: string) {
  const totp = makeTotp(secretBase32, "admin")
  // window: 1 allows one 30-second step of clock drift either way
  return totp.validate({ token: token.replace(/\s/g, ""), window: 1 }) !== null
}

export function qrFor(secretBase32: string, label: string) {
  return QRCode.toDataURL(makeTotp(secretBase32, label).toString())
}

// ---- Backup codes ----

export function generateBackupCodes(count = 8) {
  return Array.from({ length: count }, () => {
    const raw = randomBytes(6).toString("hex") // 12 characters
    return `${raw.slice(0, 6)}-${raw.slice(6)}`
  })
}

export function hashCode(code: string) {
  return createHash("sha256")
    .update(code.replace(/-/g, "").trim().toLowerCase())
    .digest("hex")
}

// ---- "MFA passed" cookie ----

function sign(value: string) {
  return createHmac("sha256", process.env.AUTH_SECRET!)
    .update(`mfa-cookie:${value}`)
    .digest("hex")
}

export async function setMfaCookie(userId: string) {
  const expires = Date.now() + SESSION_HOURS * 3600 * 1000
  const value = `${userId}.${expires}`
  const store = await cookies()
  store.set(COOKIE_NAME, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  })
}

export async function hasMfaCookie(userId: string) {
  const store = await cookies()
  const raw = store.get(COOKIE_NAME)?.value
  if (!raw) return false

  const parts = raw.split(".")
  if (parts.length !== 3) return false
  const [uid, expires, signature] = parts

  const expected = Buffer.from(sign(`${uid}.${expires}`))
  const actual = Buffer.from(signature)
  if (expected.length !== actual.length) return false
  if (!timingSafeEqual(expected, actual)) return false

  return uid === userId && Number(expires) > Date.now()
}

export async function clearMfaCookie() {
  const store = await cookies()
  store.delete(COOKIE_NAME)
}