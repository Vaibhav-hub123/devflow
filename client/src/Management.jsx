import { label } from './model'
import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { UserPlus } from 'lucide-react'
import { api, resource } from './api'
import { Form, Panel, Avatar, DeleteAction } from './ui'
import { priorities, statuses } from './model'

function Options({ values }) {
  return values.map((s) => (
    <option key={s} value={s}>
      {label(s)}
    </option>
  ))
}
export function TaskPanel({ project, task, members, write, manage, close }) {
  const path = resource(project._id, 'tasks'),
    client = useQueryClient()
  const existing = !!task._id
  async function save(method, data) {
    await api(path + (existing ? '/' + task._id : ''), method, data)
    client.invalidateQueries({ queryKey: [path] })
    toast.success(method === 'DELETE' ? 'Task deleted' : existing ? 'Task updated' : 'Task created')
    close()
  }
  return (
    <Panel title={existing ? 'Task details' : 'New task'} close={close}>
      <Form
        disabled={!write}
        submit={existing ? 'Save changes' : 'Create task'}
        save={(fields) => {
          const data = {
            ...fields,
            deadline: fields.deadline || null,
            assignedTo: fields.assignedTo || null,
          }
          if (existing) {
            const previous = {
              ...task,
              deadline: task.deadline?.slice(0, 10) || null,
              assignedTo: task.assignedTo?._id || null,
            }
            for (const key of Object.keys(data)) if (data[key] === previous[key]) delete data[key]
            if (!Object.keys(data).length) return close()
          }
          return save(existing ? 'PATCH' : 'POST', data)
        }}
      >
        <label>
          Title
          <textarea
            className="titleField"
            required
            name="title"
            minLength={3}
            maxLength={100}
            defaultValue={task.title}
          />
        </label>
        <label>
          Description
          <textarea maxLength={1000} name="description" defaultValue={task.description} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={task.status || 'TODO'}>
            <Options values={statuses} />
          </select>
        </label>
        <label>
          Priority
          <select name="priority" defaultValue={task.priority || 'MEDIUM'}>
            <Options values={priorities} />
          </select>
        </label>
        <label>
          Assigned to
          <select name="assignedTo" defaultValue={task.assignedTo?._id || ''}>
            <option value="">Unassigned</option>
            {members
              .filter((m) => m.user)
              .map(({ user }) => (
                <option key={user._id} value={user._id}>
                  {user.name} · {user.email}
                </option>
              ))}
          </select>
        </label>
        <label>
          Deadline
          <input type="date" name="deadline" defaultValue={task.deadline?.slice(0, 10)} />
        </label>
      </Form>
      {existing && manage && (
        <DeleteAction
          text="Delete task"
          description={'Delete “' + task.title + '” from this project?'}
          remove={() => save('DELETE')}
        />
      )}
    </Panel>
  )
}
export function Members({ project, members, manage }) {
  const [adding, set] = useState(false)
  const owner = project.role === 'OWNER'
  const client = useQueryClient(),
    path = resource(project._id, 'members')
  async function update(data, id) {
    await api(id ? path + '/' + id : path, id ? 'DELETE' : 'POST', data)
    client.invalidateQueries({ queryKey: [path] })
    if (id) client.invalidateQueries({ queryKey: [resource(project._id, 'tasks')] })
    set(false)
    toast.success(id ? 'Member removed' : 'Member added')
  }
  return (
    <section>
      <header className="row">
        <h2>Project members</h2>
        {manage && (
          <button className="primary" onClick={() => set(true)}>
            <UserPlus />
            Add member
          </button>
        )}
      </header>
      {members.map(({ user, role, _id }) => (
        <div className="member row" key={_id}>
          <div className="group">
            <Avatar person={user} />
            <div>
              <strong>{user?.name}</strong>
              <p>{user?.email}</p>
            </div>
          </div>
          <div className="group">
            <code>{role}</code>
            {manage && user && role !== 'OWNER' && (role !== 'ADMIN' || owner) && (
              <DeleteAction
                text="Remove member"
                description={
                  user.name + ' will lose access and their tasks will become unassigned.'
                }
                remove={() => update(undefined, user._id)}
              />
            )}
          </div>
        </div>
      ))}
      {adding && (
        <Panel title="Add member" close={() => set(false)}>
          <p>Enter the email of an existing DevFlow user.</p>
          <Form save={(data) => update(data)} submit="Add member">
            <label>
              Email
              <input name="email" type="email" required />
            </label>
            <label>
              Role
              <select name="role">
                <Options values={owner ? ['MEMBER', 'VIEWER', 'ADMIN'] : ['MEMBER', 'VIEWER']} />
              </select>
            </label>
          </Form>
        </Panel>
      )}
    </section>
  )
}
