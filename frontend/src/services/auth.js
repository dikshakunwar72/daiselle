/*
 * Accounts kept in this browser, for when the site runs without its server
 * (no VITE_API_URL). With the server, store/authStore.js signs in there.
 *
 * An account here is a local profile: the password is never stored, only a
 * salted PBKDF2 hash made with the browser's Web Crypto API.
 */

const ACCOUNTS_KEY = 'daiselle-accounts'
const ITERATIONS = 120000

const enc = new TextEncoder()
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)))

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || {}
  } catch {
    return {}
  }
}
const writeAccounts = (accounts) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256)
  return toHex(bits)
}

/** Constant-time comparison so a wrong password takes as long as a nearly-right one. */
function sameHash(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const publicUser = ({ id, name, email, joinedAt }) => ({ id, name, email, joinedAt })

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Returns a message for each invalid field, or an empty object. */
export function validateRegistration({ name, email, password, confirm }) {
  const errors = {}
  if (!name.trim()) errors.name = 'Enter the name other readers will see.'
  else if (name.trim().length > 40) errors.name = 'Keep your name under 40 characters.'
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter an email address like name@example.com.'
  return { ...errors, ...validateNewPassword({ password, confirm }) }
}

/** The password rules shared by sign-up, reset and change (the server checks them again). */
export function validateNewPassword({ password, confirm }) {
  const errors = {}
  if (password.length < 8) errors.password = 'Use at least 8 characters.'
  else if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) errors.password = 'Use at least one letter and one number.'
  if (confirm !== password) errors.confirm = 'The two passwords don’t match.'
  return errors
}

export async function register({ name, email, password }) {
  const accounts = readAccounts()
  const id = email.trim().toLowerCase()
  if (accounts[id]) throw new Error('There’s already an account with that email on this device. Sign in instead.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const account = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: email.trim(),
    joinedAt: new Date().toISOString(),
    salt: toHex(salt),
    hash: await hashPassword(password, salt),
  }
  writeAccounts({ ...accounts, [id]: account })
  return publicUser(account)
}

export async function login({ email, password }) {
  const account = readAccounts()[email.trim().toLowerCase()]
  // hash anyway so an unknown email isn't faster to reject than a wrong password
  const hash = await hashPassword(password, account ? fromHex(account.salt) : new Uint8Array(16))
  if (!account || !sameHash(hash, account.hash)) throw new Error('That email and password don’t match an account on this device.')
  return publicUser(account)
}

export function renameAccount(email, name) {
  const accounts = readAccounts()
  const id = email.trim().toLowerCase()
  if (!accounts[id]) return null
  accounts[id] = { ...accounts[id], name: name.trim() }
  writeAccounts(accounts)
  return publicUser(accounts[id])
}

export function deleteAccount(email) {
  const accounts = readAccounts()
  delete accounts[email.trim().toLowerCase()]
  writeAccounts(accounts)
}
