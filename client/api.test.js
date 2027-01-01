import { test } from 'node:test'
import assert from 'node:assert/strict'
import { progress } from './src/model.js'

test('task progress is rounded and empty projects start at zero', () => {
  assert.equal(progress([]), 0)
  assert.equal(progress([{ status: 'DONE' }, { status: 'TODO' }, { status: 'IN_PROGRESS' }]), 33)
})
test('parallel and late 401s share one rotation and retry once', async (t) => {
  const channel = globalThis.BroadcastChannel
  globalThis.BroadcastChannel = undefined
  const { api, account } = await import('./src/api.js')
  globalThis.BroadcastChannel = channel
  let rotations = 0,
    retries = 0,
    release
  const delayed = new Promise((resolve) => {
    release = resolve
  })
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.credentials, 'same-origin')
    if (url.endsWith('/login')) return Response.json({ user: { id: '1' }, accessToken: 'old' })
    if (url.endsWith('/refresh')) {
      rotations++
      await new Promise((resolve) => setImmediate(resolve))
      return Response.json({ accessToken: 'new' })
    }
    if (options.headers.Authorization === 'Bearer old') {
      if (url.endsWith('/slow')) await delayed
      return Response.json({ message: 'Expired' }, { status: 401 })
    }
    assert.equal(options.headers.Authorization, 'Bearer new')
    retries++
    return Response.json({ success: true })
  })
  await account('login', {})
  const slow = api('/slow')
  await Promise.all([api('/one'), api('/two')])
  release()
  await slow
  assert.equal(rotations, 1)
  assert.equal(retries, 3)
})
