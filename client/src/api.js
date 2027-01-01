let token,
  refreshing,
  generation = 0
const lock = (fn) => (navigator.locks ? navigator.locks.request('devflow-session', fn) : fn())
async function request(path, method = 'GET', data, bearer) {
  const res = await fetch('/api/v1' + path, {
    method,
    credentials: 'same-origin',
    headers: {
      ...(data && { 'Content-Type': 'application/json' }),
      ...(bearer && { Authorization: 'Bearer ' + bearer }),
    },
    body: JSON.stringify(data),
  })
  const payload = await res.json().catch(() => null)
  if (!res.ok || !payload)
    throw Object.assign(
      new Error(
        payload?.errors?.[0]?.message ||
          payload?.message ||
          'Cannot reach DevFlow. Please try again.',
      ),
      { status: res.status },
    )
  return payload
}
function reset() {
  generation++
  token = undefined
  window.dispatchEvent(new Event('session-end'))
}
const channel =
  typeof BroadcastChannel === 'function' ? new BroadcastChannel('devflow-accounts') : null
if (channel) channel.onmessage = reset

export const account = (action, fields) =>
  lock(async () => {
    const result = await request('/auth/' + action, 'POST', fields)
    generation++
    token = result.accessToken
    channel?.postMessage('changed')
    return result.user
  })
function refresh() {
  const current = generation
  refreshing ??= lock(async () => {
    if (current !== generation) throw Error('Session changed')
    const result = await request('/auth/refresh', 'POST')
    if (current === generation) token = result.accessToken
  })
    .catch((err) => {
      if (current === generation && [400, 401].includes(err.status)) reset()
      throw err
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}
export async function api(path, method, data) {
  const current = generation
  if (!token) await refresh()
  if (current !== generation) throw Error('Session changed')
  const used = token
  try {
    return await request(path, method, data, used)
  } catch (err) {
    if (err.status !== 401 || current !== generation) throw err
    // A slower 401 may arrive after another request has already rotated the cookie.
    if (token === used) await refresh()
    if (current !== generation) throw err
    return request(path, method, data, token)
  }
}
export const resource = (id = '', type = '') =>
  '/projects' + (id ? '/' + id : '') + (type ? '/' + type : '')
export function query(id, type) {
  const key = resource(id, type)
  return {
    queryKey: [key],
    queryFn: async () => (await api(key))[type || (id ? 'project' : 'projects')],
  }
}
