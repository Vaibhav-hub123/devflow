import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import Orbit from './Orbit'
import { Avatar, Brand, Failure, Form, Loading } from './ui'
import { account, api } from './api'

import { Session, useSession } from './session'
export function AuthProvider({ children }) {
  const [user, set] = useState(undefined)
  const client = useQueryClient()
  useEffect(() => {
    function end() {
      client.clear()
      set(null)
    }
    window.addEventListener('session-end', end)
    return () => window.removeEventListener('session-end', end)
  }, [client])
  async function change(action, fields) {
    const person = await account(action, fields)
    client.clear()
    set(person ?? null)
  }
  return <Session.Provider value={{ user, set, change }}>{children}</Session.Provider>
}
export function Protected() {
  const { user, set, change } = useSession(),
    location = useLocation()
  const [error, fail] = useState(null)
  useEffect(() => {
    if (user !== undefined || error) return
    let active = true
    api('/auth/me')
      .then(({ user }) => {
        if (active) set(user)
      })
      .catch((e) => {
        if (active) fail(e)
      })
    return () => {
      active = false
    }
  }, [user, set, error])
  if (user === null) return <Navigate replace to="/login" state={{ from: location.pathname }} />
  if (!user) return error ? <Failure error={error} retry={() => fail(null)} /> : <Loading />
  return (
    <>
      <header className="row appbar">
        <Brand />
        <div className="group">
          <Avatar person={user} />
          <span>{user.name}</span>
          <button
            aria-label="Log out"
            title="Log out"
            onClick={async () => {
              try {
                await change('logout')
              } catch (e) {
                toast.error(e.message)
              }
            }}
          >
            <LogOut />
          </button>
        </div>
      </header>
      <Outlet />
    </>
  )
}
export function AuthPage({ register = false }) {
  const { change, user } = useSession()
  const [visible, setVisible] = useState(false)
  const navigate = useNavigate(),
    { state } = useLocation()
  const title = register ? 'Create account' : 'Log in'
  if (user) return <Navigate replace to={state?.from || '/workspace'} />
  return (
    <main className="auth">
      <div>
        <Brand />
        <section>
          <h1>{register ? 'Join DevFlow' : 'Welcome back'}</h1>
          <p>{register ? 'Create your developer workspace.' : 'Log in to your workspace.'}</p>
          <Form
            submit={title}
            save={async (fields) => {
              if (new TextEncoder().encode(fields.password).length > 72)
                throw Error('Password must be 72 bytes or fewer.')
              await change(register ? 'register' : 'login', fields)
              navigate(state?.from || '/workspace', { replace: true })
            }}
          >
            {register && (
              <label>
                Name
                <input required name="name" autoComplete="name" minLength={3} maxLength={50} />
              </label>
            )}
            <label>
              Email
              <input required name="email" type="email" autoComplete="email" />
            </label>
            <label htmlFor="password">Password</label>
            <div className="password">
              <input
                required
                name="password"
                id="password"
                minLength={8}
                placeholder="At least 8 characters"
                autoComplete={register ? 'new-password' : 'current-password'}
                type={visible ? 'text' : 'password'}
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </Form>
          <p>
            {register ? 'Already registered?' : 'New to DevFlow?'}{' '}
            <Link to={register ? '/login' : '/register'} state={state}>
              {register ? 'Log in' : 'Create account'}
            </Link>
          </p>
        </section>
      </div>
      <aside>
        <Orbit />
      </aside>
    </main>
  )
}
