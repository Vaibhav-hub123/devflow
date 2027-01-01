import { label } from './model'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useNavigate } from 'react-router-dom'
import { api, resource } from './api'
import { DeleteAction, Form, Panel } from './ui'

export default function ProjectForm({ project, close }) {
  const client = useQueryClient(),
    navigate = useNavigate()
  const id = project?._id,
    path = resource(id)
  async function update(method, data) {
    await api(path, method, data)
    client.invalidateQueries({ queryKey: ['/projects'] })
    if (method === 'PATCH') client.invalidateQueries({ queryKey: [path] })
    if (method === 'DELETE') {
      client.removeQueries({ predicate: (q) => q.queryKey[0].startsWith(path) })
      navigate('/workspace', { replace: true })
    }
    toast.success(
      method === 'DELETE' ? 'Project deleted' : project ? 'Project updated' : 'Project created',
    )
    close()
  }
  return (
    <Panel title={project ? 'Project settings' : 'New project'} close={close}>
      <Form
        submit={project ? 'Save changes' : 'Create project'}
        save={(data) => {
          if (!data.startDate) delete data.startDate
          if (!data.deadline) delete data.deadline
          if (data.startDate && data.deadline && data.startDate > data.deadline)
            throw Error('Deadline must be on or after the start date.')
          return update(project ? 'PATCH' : 'POST', data)
        }}
      >
        <label>
          Project name
          <input required minLength={3} maxLength={100} name="name" defaultValue={project?.name} />
        </label>
        <label>
          Description
          <textarea maxLength={1000} name="description" defaultValue={project?.description} />
        </label>
        {project && (
          <label>
            Status
            <select name="status" defaultValue={project.status}>
              {['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED'].map((s) => (
                <option key={s} value={s}>
                  {label(s)}
                </option>
              ))}
            </select>
          </label>
        )}
        {['startDate', 'deadline'].map((k) => (
          <label key={k}>
            {k === 'startDate' ? 'Start date' : 'Deadline'}
            <input
              type="date"
              name={k}
              required={!!project?.[k]}
              defaultValue={project?.[k]?.slice(0, 10)}
            />
          </label>
        ))}
      </Form>
      {project?.role === 'OWNER' && (
        <DeleteAction
          text="Delete project"
          description={'All tasks and memberships for ' + project.name + ' will be deleted.'}
          remove={() => update('DELETE')}
        />
      )}
    </Panel>
  )
}
