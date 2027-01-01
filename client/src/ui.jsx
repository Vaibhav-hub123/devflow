import { label } from './model'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { X, LoaderCircle } from 'lucide-react'

export function Brand() {
  return (
    <Link to="/" className="brand">
      <img src="/favicon.svg" width="36" height="36" alt="" />
      DevFlow
    </Link>
  )
}
export function Avatar({ person }) {
  return (
    <span className="avatar" title={person?.name || 'Unassigned'}>
      {person?.name
        ?.split(' ')
        .map((s) => s[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || '–'}
    </span>
  )
}
export function Status({ value }) {
  return <span className={'status ' + value}>{label(value)}</span>
}
export function Skeleton() {
  return (
    <div className="skeleton" role="status" aria-label="Loading workspace">
      <i />
      <i />
      <i />
    </div>
  )
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" /> Loading…
    </div>
  )
}
export function Failure({ error, retry }) {
  return (
    <div role="alert" className="failure">
      {error.message} {retry && <button onClick={() => retry()}>Try again</button>}
    </div>
  )
}
export function Panel({ title, close, children, center = false }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={center ? 'center' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <header className="row">
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </section>
    </dialog>
  )
}
export function Form({ save, children, submit, disabled = false }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(null)
  async function send(e) {
    e.preventDefault()
    if (busy || disabled) return
    setBusy(true)
    setError(null)
    try {
      await save(Object.fromEntries(new FormData(e.currentTarget)))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={send}>
      <fieldset disabled={busy || disabled}>
        {children}
        {error && <Failure error={error} />}
        {!disabled && (
          <button className="primary" type="submit">
            {busy ? <LoaderCircle className="spin" /> : submit}
          </button>
        )}
      </fieldset>
    </form>
  )
}
export function DeleteAction({ text, description, remove }) {
  const [confirm, set] = useState(false)
  return (
    <>
      <button className="danger" onClick={() => set(true)}>
        {text}
      </button>
      {confirm && (
        <Panel center title={text + '?'} close={() => set(false)}>
          <p>{description} This cannot be undone.</p>
          <Form
            save={async () => {
              await remove()
              set(false)
            }}
            submit={text}
          >
            <button type="button" onClick={() => set(false)}>
              Cancel
            </button>
          </Form>
        </Panel>
      )}
    </>
  )
}
