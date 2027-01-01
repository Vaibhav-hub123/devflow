import { completed, progress } from './model'
import { useState } from 'react'
import { useQuery, useQueries } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Plus, Network, List, ArrowRight } from 'lucide-react'
import { query } from './api'
import { useSession } from './session'
import { Status, Skeleton, Loading, Failure, Panel, Avatar } from './ui'
import ProjectForm from './ProjectForm'
import Canvas from './Canvas'

function Summary({ project, tasks, error }) {
  const percent = tasks && progress(tasks)
  return (
    <>
      <span className={'ring ' + project.status} style={{ '--amount': (percent || 0) + '%' }}>
        <code>{tasks ? percent + '%' : '–'}</code>
      </span>
      <span className="summary">
        <strong>{project.name}</strong>
        <Status value={project.status} />
        <small>
          {tasks
            ? tasks.length + (tasks.length === 1 ? ' task' : ' tasks')
            : error
              ? 'Tasks unavailable'
              : 'Loading tasks...'}{' '}
          · {project.owner?.name}
        </small>
      </span>
    </>
  )
}
function Preview({ project, close, tasks, error }) {
  const team = useQuery(query(project._id, 'members'))
  return (
    <Panel title={project.name} close={close}>
      <div className="group">
        <Summary project={project} tasks={tasks} error={error} />
      </div>
      <p>{project.description}</p>
      <p>Deadline · {project.deadline?.slice(0, 10) || 'None'}</p>
      <h3>Team</h3>
      {team.error ? (
        <Failure error={team.error} retry={team.refetch} />
      ) : team.isPending ? (
        <Loading />
      ) : (
        team.data.map((m) => (
          <p className="group" key={m._id}>
            <Avatar person={m.user} />
            {m.user?.name}
          </p>
        ))
      )}
      <div>
        <Link className="btn primary" to={'/projects/' + project._id}>
          Open project <ArrowRight />
        </Link>
      </div>
    </Panel>
  )
}
export default function Dashboard() {
  const { user } = useSession()
  const [list, toggle] = useState(() => matchMedia('(max-width:760px)').matches),
    [selected, select] = useState(null),
    [create, setCreate] = useState(false)
  const projects = useQuery(query())
  const data = [...(projects.data || [])].sort((a, b) => a._id.localeCompare(b._id))
  const results = useQueries({ queries: data.map((p) => query(p._id, 'tasks')) })
  if (projects.error) return <Failure error={projects.error} retry={projects.refetch} />
  if (projects.isPending) return <Skeleton />
  const tasks = results.every((q) => q.data) ? results.flatMap((q) => q.data) : null
  const current = data.findIndex((p) => p._id === selected)
  const items = data.map((p, i) => {
    const col = i % 3,
      row = Math.floor(i / 3)
    return {
      id: p._id,
      x: col * 345,
      y: row * 202 + (col === 1 ? 78 : 0),
      parent: col ? data[i - 1]._id : data[i - 2]?._id,
      content: (
        <button
          className={'projectNode ' + (selected === p._id ? 'active' : '')}
          onClick={() => select(p._id)}
        >
          <Summary project={p} tasks={results[i].data} error={results[i].error} />
        </button>
      ),
    }
  })
  return (
    <main className="dashboard">
      <header className="row">
        <h1>My workspace</h1>
        <button className="primary" onClick={() => setCreate(true)}>
          <Plus />
          New project
        </button>
      </header>
      {data.length ? (
        <>
          <div className="row toolbar">
            <div className="stats group">
              <span>
                <code>{data.filter((p) => p.status === 'ACTIVE').length}</code> active projects
              </span>
              <span>
                <code>{tasks?.filter((t) => t.assignedTo?._id === user.id).length ?? '–'}</code>{' '}
                assigned to me
              </span>
              <span>
                <code>{tasks ? completed(tasks) : '–'}</code> completed tasks
              </span>
            </div>
            <div className="group">
              <button aria-pressed={!list} onClick={() => toggle(false)}>
                <Network />
                Constellation
              </button>
              <button aria-pressed={list} onClick={() => toggle(true)}>
                <List />
                List
              </button>
            </div>
          </div>
          {results.some((r) => r.error) && (
            <Failure
              error={Error('Some task counts are unavailable.')}
              retry={() => results.filter((r) => r.error).forEach((r) => r.refetch())}
            />
          )}
          {list ? (
            <div className="projectList">
              {items.map((i) => (
                <div key={i.id}>{i.content}</div>
              ))}
            </div>
          ) : (
            <Canvas items={items} />
          )}
          {current >= 0 && (
            <Preview
              project={data[current]}
              tasks={results[current].data}
              error={results[current].error}
              close={() => select(null)}
            />
          )}
        </>
      ) : (
        <section className="empty">
          <Network />
          <h2>Start your constellation</h2>
          <p>Create a project to plan tasks and bring your team together.</p>
          <button onClick={() => setCreate(true)}>
            Create your first project <ArrowRight />
          </button>
        </section>
      )}
      {create && <ProjectForm close={() => setCreate(false)} />}
    </main>
  )
}
