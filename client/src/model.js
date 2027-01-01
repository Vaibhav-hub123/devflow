export const label = (value) =>
  value === 'TODO'
    ? 'To do'
    : value
        .replaceAll('_', ' ')
        .toLowerCase()
        .replace(/^./, (s) => s.toUpperCase())
export const statuses = ['TODO', 'IN_PROGRESS', 'DONE']
export const priorities = ['HIGH', 'MEDIUM', 'LOW']
export const completed = (tasks) => tasks.filter((t) => t.status === 'DONE').length
export const progress = (tasks) =>
  tasks.length ? Math.round((100 * completed(tasks)) / tasks.length) : 0
