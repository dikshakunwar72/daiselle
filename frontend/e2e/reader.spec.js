import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { API_PORT, MAIL_DIR } from '../playwright.config.js'

/*
 * A reader's journey through DAISELLE, in a real browser against a real
 * (test-only) server. Book pages load from Open Library, so these need
 * an internet connection.
 */
const API = `http://127.0.0.1:${API_PORT}/api`
const BOOK = { id: 'OL66554W', title: 'Pride and Prejudice' }
const PASSWORD = 'garden-reader-42'
let n = 0
const newEmail = (who) => `${who}-${Date.now()}-${++n}@example.com`

async function signUp(page, name, email = newEmail(name.toLowerCase())) {
  await page.goto('/register')
  await page.getByLabel('Name').fill(name)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await page.getByLabel('Confirm password').fill(PASSWORD)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page.getByText(`Hello, ${name}`)).toBeVisible()
  return email
}

async function signIn(page, email, password = PASSWORD) {
  await page.goto('/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

/** An account made straight on the server, for the other readers in a test. */
async function apiReader(request, name) {
  const res = await request.post(`${API}/auth/register/`, { data: { name, email: newEmail(name.toLowerCase()), password: PASSWORD } })
  expect(res.ok()).toBeTruthy()
  const body = await res.json()
  return { ...body, headers: { Authorization: `Bearer ${body.access}` } }
}

/** What the server has in the signed-in reader's journal. */
async function serverJournal(page, request) {
  const session = await page.evaluate(() => JSON.parse(localStorage.getItem('daiselle-session')).state)
  const res = await request.get(`${API}/journal/`, { headers: { Authorization: `Bearer ${session.access}` } })
  return res.json()
}

/** Clicks a star the way a reader does: on the visible star, not the hidden radio button inside it. */
async function rate(page, stars) {
  const radio = page.getByRole('radio', { name: new RegExp(`^${stars} stars?:`) })
  await page.locator('label', { has: radio }).click()
  await expect(radio).toBeChecked()
}

async function openBook(page) {
  await page.goto(`/books/${BOOK.id}`)
  await expect(page.getByRole('heading', { level: 1, name: BOOK.title })).toBeVisible({ timeout: 45_000 })
}

test('a new reader signs up, signs out and signs back in', async ({ page }) => {
  const email = await signUp(page, 'Mira')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('/')

  await signIn(page, email, 'wrong-password-1')
  await expect(page.getByRole('alert')).toContainText('don’t match')
  await signIn(page, email)
  await expect(page.getByText('Hello, Mira')).toBeVisible()
})

test('the journal is kept in the account, not left on the computer', async ({ page, request }) => {
  const email = await signUp(page, 'Noor')
  await openBook(page)
  await page.getByRole('button', { name: 'Save to shelf' }).click()
  await page.getByLabel('Shelf', { exact: true }).selectOption('reading')
  await page.getByRole('button', { name: 'Add to favorites' }).click()

  await expect.poll(async () => (await serverJournal(page, request)).saved[BOOK.id]?.status).toBe('reading')
  expect(Object.keys((await serverJournal(page, request)).favorites)).toEqual([BOOK.id])

  await page.goto('/journal')
  await expect(page.getByRole('link', { name: BOOK.title }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto('/journal')
  await expect(page.getByText(BOOK.title)).toHaveCount(0)

  await signIn(page, email)
  await expect(page.getByRole('link', { name: BOOK.title }).first()).toBeVisible()
})

test('a journal from before signing in is only added when the reader says so', async ({ page, request }) => {
  await openBook(page)
  await page.getByRole('button', { name: 'Save to shelf' }).click()
  await signUp(page, 'Ines')

  expect(Object.keys((await serverJournal(page, request)).saved)).toEqual([])
  await expect(page.getByText(/journal from before you signed in \(1 item\)/)).toBeVisible()
  await page.getByRole('button', { name: 'Add to my account' }).click()
  await expect(page.getByRole('link', { name: BOOK.title }).first()).toBeVisible()
  expect(Object.keys((await serverJournal(page, request)).saved)).toEqual([BOOK.id])
})

test('reviews are shared with every reader, and can be edited and deleted', async ({ page, browser }) => {
  await signUp(page, 'Tomas')
  await openBook(page)
  await rate(page, 5)
  await page.getByLabel(/Your review/).fill('A sharp, funny book about first impressions.')
  await page.getByRole('button', { name: 'Publish review' }).click()
  await expect(page.getByText('A sharp, funny book about first impressions.')).toBeVisible()

  // someone else, not signed in, on another computer
  const visitor = await (await browser.newContext()).newPage()
  await openBook(visitor)
  await expect(visitor.getByText('A sharp, funny book about first impressions.')).toBeVisible()
  await expect(visitor.getByText('5.0 average from 1 review on DAISELLE')).toBeVisible()

  await page.getByRole('button', { name: 'Edit' }).click()
  await rate(page, 4)
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('4.0 average from 1 review on DAISELLE')).toBeVisible()

  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await page.getByRole('button', { name: 'Delete review' }).click()
  await expect(page.getByText('A sharp, funny book about first impressions.')).toHaveCount(0)
  await visitor.reload()
  await expect(visitor.getByRole('heading', { level: 1, name: BOOK.title })).toBeVisible({ timeout: 45_000 })
  await expect(visitor.getByText('A sharp, funny book about first impressions.')).toHaveCount(0)
})

test('a review reported by three readers is hidden', async ({ page, request }) => {
  const author = await apiReader(request, 'Spammer')
  const text = 'Cheap watches at example dot com'
  const put = await request.put(`${API}/reviews/mine/${BOOK.id}/`, { headers: author.headers, data: { bookTitle: BOOK.title, rating: 1, text } })
  const review = await put.json()

  await signUp(page, 'Lena')
  await openBook(page)
  await expect(page.getByText(text)).toBeVisible()
  await page.getByRole('button', { name: 'Report' }).click()
  await page.getByRole('button', { name: 'Send report' }).click()
  await expect(page.getByText('Choose a reason.')).toBeVisible()
  await page.getByLabel('Spam or advertising').check()
  await page.getByRole('button', { name: 'Send report' }).click()
  await expect(page.getByText('Reported', { exact: true })).toBeVisible()

  for (const name of ['Ravi', 'Sofia']) {
    const reader = await apiReader(request, name)
    await request.post(`${API}/reviews/${review.id}/report/`, { headers: reader.headers, data: { reason: 'spam' } })
  }
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: BOOK.title })).toBeVisible({ timeout: 45_000 })
  await expect(page.getByText(text)).toHaveCount(0)
})

test('a reader who forgot their password can choose a new one', async ({ page, request }) => {
  const reader = await apiReader(request, 'Ada')
  const email = reader.user.email
  fs.rmSync(MAIL_DIR, { recursive: true, force: true })

  await page.goto('/login')
  await page.getByRole('link', { name: 'Forgot your password?' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Send reset link' }).click()
  await expect(page.getByText('is on its way')).toBeVisible()

  // emails wrap long lines (quoted-printable); undo that the way a mail app does
  const mail = fs
    .readdirSync(MAIL_DIR)
    .map((f) => fs.readFileSync(path.join(MAIL_DIR, f), 'utf8'))
    .join('\n')
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
  expect(mail).toContain(`To: ${email}`)
  const link = mail.match(/http:\/\/localhost:\d+\/reset-password\?uid=[\w-]+&token=[\w-]+/)[0]

  await page.goto(link)
  await page.getByLabel('New password', { exact: true }).fill('a-new-garden-77')
  await page.getByLabel('Confirm new password').fill('a-new-garden-77')
  await page.getByRole('button', { name: 'Save new password' }).click()
  await expect(page).toHaveURL(/\/login$/)

  await signIn(page, email, 'a-new-garden-77')
  await expect(page.getByText('Hello, Ada')).toBeVisible()

  // the same link can't be used twice
  await page.goto(link)
  await page.getByLabel('New password', { exact: true }).fill('another-one-88')
  await page.getByLabel('Confirm new password').fill('another-one-88')
  await page.getByRole('button', { name: 'Save new password' }).click()
  await expect(page.getByRole('alert')).toContainText('expired or was already used')
})

const PAGES = ['/', '/discover', '/authors', '/characters', '/genres', '/adaptations', '/search?q=dune', '/world-map', '/about', '/privacy', '/terms', '/contact', '/journal']

test('every main page opens without errors', async ({ page }) => {
  const errors = []
  page.on('pageerror', (err) => errors.push(`${page.url()}: ${err.message}`))
  for (const url of PAGES) {
    await page.goto(url)
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
  }
  expect(errors).toEqual([])
})
