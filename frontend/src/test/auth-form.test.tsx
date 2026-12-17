import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import AuthForm, { validate } from '@/pages/AuthForm'
import { useAuth } from '@/store/auth'
import { useUi } from '@/store/ui'

const renderForm = (mode: 'login' | 'register') =>
  render(<QueryClientProvider client={new QueryClient()}><MemoryRouter><AuthForm mode={mode} /></MemoryRouter></QueryClientProvider>)

describe('validate()', () => {
  it('accepts valid registration input', () => {
    expect(validate('register', { email: 'a@b.jp', password: 'password1', displayName: 'Aye' })).toEqual({})
  })
  it('flags bad email, short password and empty name', () => {
    expect(validate('register', { email: 'nope', password: 'short', displayName: ' ' })).toEqual({ email: 'email', password: 'length', displayName: 'required' })
  })
  it('only requires a non-empty password on login', () => {
    expect(validate('login', { email: 'a@b.jp', password: 'x', displayName: '' })).toEqual({})
  })
})

describe('AuthForm', () => {
  beforeEach(() => { useUi.setState({ lang: 'en' }); useAuth.setState({ accessToken: null, refreshToken: null }); vi.restoreAllMocks() })

  it('blocks submit and shows errors when fields are invalid', async () => {
    const f = vi.spyOn(globalThis, 'fetch')
    renderForm('register')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThan(0)
    expect(f).not.toHaveBeenCalled()
  })

  it('stores tokens after a successful sign-in', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ accessToken: 'a', refreshToken: 'r', expiresInSeconds: 1 }), { status: 200 }))
    renderForm('login')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.jp')
    await userEvent.type(screen.getByLabelText('Password'), 'password1')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(useAuth.getState().accessToken).toBe('a'))
  })

  it('shows a translated message for wrong credentials', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify({ code: 'BAD_CREDENTIALS', message: 'x' }), { status: 401 }))
    renderForm('login')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.jp')
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpass')
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Email or password is incorrect.')).toBeInTheDocument()
  })
})
