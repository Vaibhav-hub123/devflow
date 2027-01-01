import { label } from './model'
import { statuses, priorities } from './model'
import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
} from '@dnd-kit/core'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { GripVertical, Plus } from 'lucide-react'
import { api, resource } from './api'
import { Avatar, Status } from './ui'
import Canvas from './Canvas'

const short = (t) => '#' + t._id.slice(-5).toUpperCase()
function Card({ task, open, handle }) {
  return (
    <article className={'task ' + task.status}>
      {handle}
      <button onClick={() => open(task)}>
        <span className="row">
          <code>{short(task)}</code>
          <code className={task.priority}>{label(task.priority)}</code>
        </span>
        <strong>{task.title}</strong>
        <span className="row">
          <small>{task.deadline?.slice(0, 10) || 'No deadline'}</small>
          <Avatar person={task.assignedTo} />
        </span>
      </button>
    </article>
  )
}
function Draggable({ task, open, write }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: task._id,
    disabled: !write,
  })
  return (
    <div ref={setNodeRef} style={{ opacity: isDragging ? 0.35 : 1 }}>
      <Card
        task={task}
        open={open}
        handle={
          write && (
            <button
              className="grip"
              ref={setActivatorNodeRef}
              {...attributes}
              {...listeners}
              aria-label={'Move ' + task.title}
            >
              <GripVertical />
            </button>
          )
        }
      />
    </div>
  )
}
function Column({ status, tasks, write, open }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <section ref={setNodeRef} className={'column ' + (isOver ? 'over' : '')}>
      <header className="row">
        <div className="group">
          <Status value={status} />
          <code>{tasks.length}</code>
        </div>
        {write && (
          <button aria-label={'Add task to ' + label(status)} onClick={() => open({ status })}>
            <Plus />
          </button>
        )}
      </header>
      {tasks.map((t) => (
        <Draggable key={t._id} task={t} write={write} open={open} />
      ))}
      {!tasks.length && <p>No tasks here</p>}
    </section>
  )
}
export function Board({ tasks, write, open, project }) {
  const [active, set] = useState(null)
  const client = useQueryClient(),
    path = resource(project._id, 'tasks'),
    queryKey = [path]
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  )
  const move = useMutation({
    mutationFn: ({ id, status }) => api(path + '/' + id, 'PATCH', { status }),
    onMutate: async ({ id, status }) => {
      await client.cancelQueries({ queryKey })
      const previous = client.getQueryData(queryKey)
      client.setQueryData(
        queryKey,
        previous.map((t) => (t._id === id ? { ...t, status } : t)),
      )
      return previous
    },
    onError: (err, _, previous) => {
      client.setQueryData(queryKey, previous)
      toast.error(err.message)
    },
    onSuccess: () => toast.success('Task moved'),
    onSettled: () => client.invalidateQueries({ queryKey }),
  })
  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => set(tasks.find((t) => t._id === active.id))}
      onDragCancel={() => set(null)}
      onDragEnd={({ over }) => {
        if (over && active && active.status !== over.id)
          move.mutate({ id: active._id, status: over.id })
        set(null)
      }}
    >
      <div className="board">
        {statuses.map((s) => (
          <Column
            key={s}
            status={s}
            tasks={tasks.filter((t) => t.status === s)}
            write={write && !move.isPending}
            open={open}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>{active && <Card task={active} open={open} />}</DragOverlay>
    </DndContext>
  )
}
export function TaskList({ tasks, open }) {
  const [search, set] = useState(''),
    [status, filter] = useState(''),
    [sort, order] = useState('title')
  const rows = tasks
    .filter(
      (t) =>
        (!status || t.status === status) &&
        [t.title, t.assignedTo?.name, short(t)]
          .join(' ')
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'priority'
        ? priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
        : (a[sort] || '9999').localeCompare(b[sort] || '9999'),
    )
  return (
    <>
      <div className="group filters">
        <input
          type="search"
          aria-label="Find tasks"
          placeholder="Search task or assignee"
          value={search}
          onChange={(e) => set(e.target.value)}
        />
        <select aria-label="Filter status" onChange={(e) => filter(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
        <select aria-label="Sort tasks" onChange={(e) => order(e.target.value)}>
          {['title', 'priority', 'deadline'].map((s) => (
            <option value={s} key={s}>
              Sort by {s}
            </option>
          ))}
        </select>
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {['Task', 'Status', 'Priority', 'Assigned to', 'Deadline'].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t._id}>
                <td>
                  <button onClick={() => open(t)}>
                    <code>{short(t)}</code>
                    <span>{t.title}</span>
                  </button>
                </td>
                <td>
                  <Status value={t.status} />
                </td>
                <td className={t.priority}>{label(t.priority)}</td>
                <td>{t.assignedTo?.name || 'Unassigned'}</td>
                <td>{t.deadline?.slice(0, 10) || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p>No matching tasks</p>}
    </>
  )
}
export function Blueprint({ tasks, open }) {
  let col = 0
  const items = []
  for (const status of statuses) {
    const group = tasks.filter((t) => t.status === status)
    items.push({
      id: status,
      x: col * 365,
      y: 0,
      content: (
        <div className="hub">
          <Status value={status} /> · {group.length}
        </div>
      ),
    })
    let y = 100
    for (const task of group) {
      items.push({
        id: task._id,
        parent: status,
        x: col * 365 + 60,
        y,
        content: (
          <div className="blueTask">
            <Card task={task} open={open} />
          </div>
        ),
      })
      y += 180
    }
    col++
  }
  return (
    <>
      <p>Lines group tasks by status. Select a task to inspect it.</p>
      <Canvas grid items={items} />
    </>
  )
}
