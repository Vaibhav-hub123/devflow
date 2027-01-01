import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Columns3,
  List,
  Workflow,
  Users,
  Settings2,
  Plus,
  ChevronRight,
  Network,
} from 'lucide-react'
import { query } from './api'
import { Avatar, Status, Failure, Skeleton } from './ui'
import { progress } from './model'
import ProjectForm from './ProjectForm'
import { Board, TaskList, Blueprint } from './Tasks'
import { TaskPanel, Members } from './Management'
import './project.css'

const views = [
  ['Board', Columns3, Board],
  ['List', List, TaskList],
  ['Blueprint', Workflow, Blueprint],
  ['Members', Users, Members],
]
export default function Project() {
  const { id } = useParams()
  const project = useQuery(query(id)),
    tasks = useQuery(query(id, 'tasks')),
    members = useQuery(query(id, 'members'))
  const failed = [project, tasks, members].find((q) => q.error)
  if (failed)
    return (
      <main className="dashboard">
        <Link to="/workspace">Back to workspace</Link>
        <Failure error={failed.error} retry={failed.refetch} />
      </main>
    )
  if (!project.data || !tasks.data || !members.data) return <Skeleton />
  return <Workspace key={id} project={project.data} tasks={tasks.data} members={members.data} />
}
function Workspace({ project, tasks, members }) {
  const [view, show] = useState(0),
    [task, open] = useState(null),
    [edit, settings] = useState(false)
  const View = views[view][2]
  const manage = ['OWNER', 'ADMIN'].includes(project.role),
    write = manage || project.role === 'MEMBER'
  const props = { project, tasks, members, write, manage, open }
  return (
    <main className="workspace">
      <nav aria-label="Project views">
        <Link to="/workspace" title="Workspace" aria-label="Workspace">
          <Network />
        </Link>
        {views.map(([name, Icon], i) => (
          <button key={name} aria-pressed={i === view} onClick={() => show(i)}>
            <Icon />
            {name}
          </button>
        ))}
      </nav>
      <section className="desk">
        <div className="group crumbs">
          <Link to="/workspace">Workspace</Link>
          <ChevronRight />
          {project.name}
          <ChevronRight />
          {views[view][0]}
        </div>
        <header className="row">
          <div className="group">
            <h1>{project.name}</h1>
            <Status value={project.status} />
          </div>
          <div className="group">
            {manage && (
              <button onClick={() => settings(true)}>
                <Settings2 />
                Settings
              </button>
            )}
            {write && view !== 3 && (
              <button className="primary" onClick={() => open({})}>
                <Plus />
                New task
              </button>
            )}
          </div>
        </header>
        {project.description && <p>{project.description}</p>}
        <div className="row meta">
          <div className="group">
            <progress max="100" value={progress(tasks)} aria-label="Task progress" />
            <code>
              {progress(tasks)}% · {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
            </code>
            {project.deadline && <code>Due {project.deadline.slice(0, 10)}</code>}
          </div>
          <button onClick={() => show(3)} aria-label="View members">
            {members.slice(0, 4).map((m) => (
              <Avatar key={m._id} person={m.user} />
            ))}
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </button>
        </div>
        <div className="view" key={view}>
          <View {...props} />
        </div>
        {edit && <ProjectForm project={project} close={() => settings(false)} />}
        {task && <TaskPanel {...props} task={task} close={() => open(null)} />}
      </section>
    </main>
  )
}
