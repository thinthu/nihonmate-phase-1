import { api, ApiError } from '@/services/api'
import { useAuth } from '@/store/auth'

const json = (status: number, body?: unknown) => new Response(body === undefined ? null : JSON.stringify(body), { status })

describe('api client', () => {
  beforeEach(() => { useAuth.setState({ accessToken: 'old', refreshToken: 'r1' }); vi.restoreAllMocks() })

  it('sends the bearer token and parses JSON', async () => {
    const f = vi.spyOn(globalThis, 'fetch').mockResolvedValue(json(200, { ok: 1 }))
    expect(await api('/api/x')).toEqual({ ok: 1 })
    expect((f.mock.calls[0][1]!.headers as Headers).get('Authorization')).toBe('Bearer old')
  })

  it('refreshes once on 401 and retries with the new token', async () => {
    const f = vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(json(401, { code: 'X' }))
      .mockResolvedValueOnce(json(200, { accessToken: 'new', refreshToken: 'r2', expiresInSeconds: 1800 }))
      .mockResolvedValueOnce(json(200, { done: true }))
    expect(await api('/api/x')).toEqual({ done: true })
    expect(f).toHaveBeenCalledTimes(3)
    expect(useAuth.getState().accessToken).toBe('new')
    expect(useAuth.getState().refreshToken).toBe('r2')
  })

  it('signs the user out when refresh fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(json(401, {})).mockResolvedValueOnce(json(401, {}))
    await expect(api('/api/x')).rejects.toBeInstanceOf(ApiError)
    expect(useAuth.getState().accessToken).toBeNull()
  })

  it('exposes server error codes and field errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(json(400, { code: 'VALIDATION_FAILED', message: 'm', fields: { email: 'bad' } }))
    await expect(api('/api/x')).rejects.toMatchObject({ status: 400, code: 'VALIDATION_FAILED', fields: { email: 'bad' } })
  })

  it('reports an unreachable network as NETWORK', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('failed'))
    await expect(api('/api/x')).rejects.toMatchObject({ code: 'NETWORK' })
  })
})
