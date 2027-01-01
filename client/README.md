# DevFlow frontend

## 1. Repository and architecture

Use Node 24. Run `npm ci` in both `server` and `client`. The existing server expects a transaction-capable MongoDB replica set, a JWT secret and a port in `server/.env` (MONGODB_URI, JWT_ACCESS_SECRET and PORT=5000). Keep secrets out of the browser.

Start `npm run dev` in each directory in separate terminals. Open the URL Vite prints. Visit `/api/v1/health` on that origin to check the proxy in `vite.config.js`. In production serve `dist` with SPA fallback and proxy `/api` to Express first. Use HTTPS and enable the Secure cookie flag at deployment. The existing controller explicitly sets it to false.

`src/App.jsx` wires React Router to the auth provider and TanStack Query. Lazy imports keep the graph and drag libraries off the initial landing page. Server routes, services and validators define all allowed fields and actions.

## 2. Shared UI

`src/index.css` defines custom properties and locally served fonts. `src/ui.jsx` composes forms and native dialogs through children props. A ref opens the dialog after mount. Local state tracks errors and pending submissions. `public/favicon.svg` supplies the shared mark for the tab and header.

Tab through a form, leave required fields blank, then press Escape and check focus returns. Enable reduced motion at OS level to disable animation.

## 3. Landing page

`src/Orbit.jsx` maps coordinates to SVG paths and icons. A ref moves the group without rerendering React on each pointer event. `src/Landing.jsx` and `src/landing.css` use an IntersectionObserver to switch the showcase from the map to the board. Example data lives only in this marketing component.

Scroll to Product, switch to Constellation, then choose each project. Its name and tasks should change. Follow both authentication links.

## 4. Sessions

`src/Auth.jsx` and `src/session.js` share user state with Context. Undefined means restoration is pending and null means signed out. `src/api.js` keeps the 15-minute bearer token in module memory. A protected reload asks Express to rotate its HTTP-only cookie and calls /auth/me. Concurrent 401s await one promise. A late 401 compares the token it sent with the current one. Each request retries at most once. Web Locks serialize cookie changes across supporting tabs. BroadcastChannel informs other tabs of account changes without sending tokens.

Register, reload /workspace and inspect Network for refresh followed by me. Check that local storage contains no tokens. Log out and reload a protected URL. You should reach login. Try an incorrect password and then a valid one.

## 5. Constellation

`src/Dashboard.jsx` sorts project IDs and calculates staggered positions. React Flow in `src/Canvas.jsx` handles pan, zoom and fit. Edges are visual guides. `src/ProjectForm.jsx` handles create, edit and delete. Project dates can be set or changed. The validator does not accept clearing a previously set project date.

Create two projects, select each node, check the team preview and switch to List. The mobile default is List. Change one project to Active in Settings. Assigned counts include all tasks assigned to the signed-in user. Completed counts include everyone's done tasks. `src/model.js` derives progress from done divided by total.

There is no aggregate endpoint. The dashboard requests one task list per project and caches each for a minute before considering it stale. Team lists load on demand. Very large workspaces may reach the existing global limit of 200 requests per 15 minutes.

## 6. Blueprint

`src/Project.jsx` supplies project, member and task props to each view. `src/Tasks.jsx` uses one query cache entry for the board, list and Blueprint. `src/project.css` and `src/App.css` handle responsive layouts. A drag snapshots the cache, applies a local status change, restores the snapshot on failure and reconciles with Express. The task form offers an equivalent status control. Blueprint edges connect each task to its status only.

Drag a task, reload and verify persistence. Block the task PATCH in browser developer tools and repeat to see rollback. Test the list search, status filter, sort, zoom controls and task selection.

## 7. Task and team permissions

`src/Management.jsx` sends changed task fields only. Clearing an assignee or task deadline sends null. Server membership remains authoritative. Use separate browser profiles with registered test accounts.

| Role | Expected controls |
| --- | --- |
| Owner | All actions including project deletion and admin management |
| Admin | Edit project, manage tasks, add or remove members and viewers |
| Member | Create, edit and assign tasks |
| Viewer | Read tasks, project and team |

Add each role by email. Try clearing and restoring assignment. Remove an assigned member and verify their tasks become unassigned. Cancel a deletion, then confirm it on disposable data. There is no member role update API. Removing and adding a member is not equivalent because removal clears assignments.

## 8. Verification

From client run `npm run lint`, `node --test api.test.js` and `npm run build`. The two Node tests cover progress and parallel or late unauthorized responses. They use a stubbed fetch and require no database. The browser checks above exercise the real API. Use disposable data and a separate test database. Check mobile widths, keyboard focus, loading skeletons and error recovery with network throttling.
