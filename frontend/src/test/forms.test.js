import { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { validateNewPassword, validateRegistration } from '@/services/auth'
import { fieldErrors, toFriendlyError } from '@/services/apiClient'
import { describeAuthError, safeNext } from '@/pages/Auth/authRedirect'

/** An error shaped like the ones axios gives for a server answer. */
function serverError(status, data) {
  const err = new AxiosError('Request failed', 'ERR_BAD_REQUEST')
  err.response = { status, data }
  return err
}

describe('password rules', () => {
  it('asks for 8 characters with a letter and a number, typed the same twice', () => {
    expect(validateNewPassword({ password: 'short1', confirm: 'short1' }).password).toMatch(/8 characters/)
    expect(validateNewPassword({ password: 'onlyletters', confirm: 'onlyletters' }).password).toMatch(/letter and one number/)
    expect(validateNewPassword({ password: 'garden-42', confirm: 'garden-43' }).confirm).toMatch(/don’t match/)
    expect(validateNewPassword({ password: 'garden-42', confirm: 'garden-42' })).toEqual({})
  })

  it('checks the name and email when signing up', () => {
    const errors = validateRegistration({ name: ' ', email: 'not-an-email', password: 'garden-42', confirm: 'garden-42' })
    expect(Object.keys(errors).sort()).toEqual(['email', 'name'])
  })
})

describe('server messages', () => {
  it('reads field messages from a 400 answer', () => {
    expect(fieldErrors(serverError(400, { email: ['Taken.', 'Really.'] }))).toEqual({ email: 'Taken. Really.' })
    expect(fieldErrors(serverError(500, { email: ['x'] }))).toEqual({})
  })

  it('gives a readable message for each kind of failure', () => {
    expect(toFriendlyError(serverError(401, { detail: 'That email and password don’t match an account.' }))).toMatch(/don’t match/)
    expect(toFriendlyError(serverError(400, { detail: ['This reset link has expired.'] }))).toBe('This reset link has expired.')
    expect(toFriendlyError(serverError(429, {}))).toMatch(/busy/)
    expect(toFriendlyError(serverError(503, {}))).toMatch(/resting/)
    const offline = new AxiosError('Network Error', 'ERR_NETWORK')
    expect(toFriendlyError(offline)).toMatch(/could not reach/)
  })

  it('puts the server’s password rules under the password field', () => {
    const err = serverError(400, { non_field_errors: ['This password is too common.'] })
    expect(describeAuthError(err, 'password')).toEqual({ fields: { password: 'This password is too common.' }, failure: '' })
    expect(describeAuthError(new Error('No account on this device.'))).toEqual({ fields: {}, failure: 'No account on this device.' })
  })
})

describe('after signing in', () => {
  it('only goes on to pages of this site', () => {
    expect(safeNext(new URLSearchParams('next=/journal/quotes'))).toBe('/journal/quotes')
    expect(safeNext(new URLSearchParams('next=//evil.example'))).toBe('/journal')
    expect(safeNext(new URLSearchParams('next=https://evil.example'))).toBe('/journal')
  })
})
