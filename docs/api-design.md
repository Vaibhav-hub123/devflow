# DevFlow — API Design

## 1. API Overview

DevFlow uses a RESTful API for communication between the React frontend and Node.js/Express backend.

The API is versioned using:

/api/v1

Example:

/api/v1/auth/login

Real-time functionality will be handled separately using Socket.IO.

---

# 2. API Conventions

## Base URL

/api/v1

## HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve resources |
| POST | Create resources |
| PATCH | Update resources |
| DELETE | Delete resources |

## Data Format

Normal API requests and responses use JSON.

File uploads use multipart/form-data.

---

# 3. Authentication

Authentication endpoints:

## Register

POST /api/v1/auth/register

Creates a new user account.

### Request

```text
name
email
password



Process
Validate input
    ↓
Check whether email already exists
    ↓
Hash password
    ↓
Create user
    ↓
Create authenticated session
    ↓
Return user/session information

Login

POST /api/v1/auth/login

Authenticates an existing user.

Request
email
password
Process
Find user
    ↓
Verify password
    ↓
Create authenticated session
    ↓
Return authenticated user/session
Logout

POST /api/v1/auth/logout

Terminates the current authenticated session.

Current User

GET /api/v1/auth/me

Returns information about the currently authenticated user.

This endpoint is used by the frontend when the application initially loads.

4. User Endpoints
Get User

GET /api/v1/users/:id

Returns a user's public profile.

Update Current User

PATCH /api/v1/users/me

Updates the authenticated user's profile.

Possible fields:

name
bio
avatar

Sensitive account information must be handled through dedicated secure endpoints where appropriate.

5. Project Endpoints
Get Projects

GET /api/v1/projects

Returns projects accessible to the authenticated user.

Create Project

POST /api/v1/projects

Creates a new project.

Request
name
description
startDate
deadline

The authenticated user becomes the project owner.

The following operations occur:

Create Project
    ↓
Create project_members record
    ↓
Assign OWNER role
Get Project

GET /api/v1/projects/:projectId

Returns information about a specific project.

Update Project

PATCH /api/v1/projects/:projectId

Updates project information.

Authorization is required.

Delete Project

DELETE /api/v1/projects/:projectId

Deletes a project.

Initially, only the project Owner is permitted to perform this operation.

6. Project Member Endpoints
Get Project Members

GET /api/v1/projects/:projectId/members

Returns members of a project.

Update Member Role

PATCH /api/v1/projects/:projectId/members/:userId

Changes a user's role within a project.

Request
role

Allowed roles:

OWNER
ADMIN
MEMBER
VIEWER

Authorization rules will be enforced by the backend.

Remove Member

DELETE /api/v1/projects/:projectId/members/:userId

Removes a user from a project.

The backend must verify that the authenticated user has permission to perform this operation.

7. Invitation Endpoints

Invitations are used to add users to projects.

Create Invitation

POST /api/v1/projects/:projectId/invitations

Creates a project invitation.

Request
invitee
role
Get Invitations

GET /api/v1/invitations

Returns invitations relevant to the authenticated user.

Accept Invitation

POST /api/v1/invitations/:invitationId/accept

Accepts a project invitation.

Process
Validate invitation
    ↓
Check expiration
    ↓
Check current membership
    ↓
Create project_members record
    ↓
Mark invitation ACCEPTED
    ↓
Create activity
    ↓
Create notification where appropriate
Decline Invitation

POST /api/v1/invitations/:invitationId/decline

Declines a project invitation.

8. Task Endpoints
Get Project Tasks

GET /api/v1/projects/:projectId/tasks

Returns tasks belonging to a project.

Supported query parameters may include:

status
priority
assignee
search
dueDate
sort
page
limit

Example:

GET /api/v1/projects/:projectId/tasks?status=IN_PROGRESS
Create Task

POST /api/v1/projects/:projectId/tasks

Creates a task inside a project.

Request
title
description
assignee
status
priority
labels
dueDate
Process
Authenticate
    ↓
Check project membership
    ↓
Check permission
    ↓
Validate input
    ↓
Create task
    ↓
Create activity
    ↓
Create notification if necessary
    ↓
Emit real-time event
    ↓
Return task
Get Task

GET /api/v1/tasks/:taskId

Returns task details.

Update Task

PATCH /api/v1/tasks/:taskId

Updates task information.

Possible fields:

title
description
assignee
status
priority
labels
dueDate

Changing the status is also how Kanban drag-and-drop operations are handled.

Delete Task

DELETE /api/v1/tasks/:taskId

Deletes a task.

Authorization is required.

9. Kanban Board

The Kanban board does not have its own database collection.

Task status determines the Kanban column.

Allowed statuses:

BACKLOG
TODO
IN_PROGRESS
REVIEW
DONE

Example:

Task status = TODO
        ↓
Appears in TODO column

Moving a task between columns results in:

PATCH /api/v1/tasks/:taskId

status = IN_PROGRESS

The backend then:

Update task
    ↓
Create activity
    ↓
Emit real-time event
    ↓
Create notifications where appropriate
10. Comment Endpoints
Get Task Comments

GET /api/v1/tasks/:taskId/comments

Returns comments belonging to a task.

Create Comment

POST /api/v1/tasks/:taskId/comments

Request
content
Process
Validate
    ↓
Create comment
    ↓
Create activity
    ↓
Create notifications
    ↓
Emit real-time event
Delete Comment

DELETE /api/v1/comments/:commentId

Deletes a comment if the authenticated user has permission.

11. Activity Endpoints
Get Project Activity

GET /api/v1/projects/:projectId/activity

Returns the activity history of a project.

Pagination should be supported.

Example:

?page=1&limit=20

Activity records may include:

PROJECT_CREATED
PROJECT_UPDATED
MEMBER_ADDED
MEMBER_REMOVED
TASK_CREATED
TASK_UPDATED
TASK_ASSIGNED
TASK_STATUS_CHANGED
TASK_COMPLETED
COMMENT_CREATED
FILE_UPLOADED
12. Notification Endpoints
Get Notifications

GET /api/v1/notifications

Returns notifications for the authenticated user.

Mark Notification as Read

PATCH /api/v1/notifications/:notificationId/read

Marks a notification as read.

Mark All Notifications as Read

PATCH /api/v1/notifications/read-all

Marks all relevant notifications as read.

Delete Notification

DELETE /api/v1/notifications/:notificationId

Deletes a notification.

13. File Endpoints

Files are stored using external file/object storage.

MongoDB stores file metadata.

Upload Project File

POST /api/v1/projects/:projectId/files

Uses:

multipart/form-data
Process
Receive file
    ↓
Validate file
    ↓
Upload to external storage
    ↓
Receive storage URL
    ↓
Store metadata in MongoDB
    ↓
Create activity
    ↓
Return file information
Upload Task File

POST /api/v1/tasks/:taskId/files

Uploads a file associated with a specific task.

Get Project Files

GET /api/v1/projects/:projectId/files

Returns files associated with a project.

Delete File

DELETE /api/v1/files/:fileId

Deletes a file.

The backend should remove the stored file and its corresponding database metadata where appropriate.

14. Calendar Endpoint

The calendar does not require a dedicated database collection.

Calendar information is generated from existing project and task data.

Get Project Calendar

GET /api/v1/projects/:projectId/calendar

Returns calendar-friendly events derived from:

Task due dates
Project deadlines

Possible response event structure:

id
title
type
start
end
relatedTask
relatedProject
15. Dashboard Endpoint
Get Dashboard

GET /api/v1/dashboard

Returns aggregated information relevant to the authenticated user.

Possible information:

projects
totalTasks
completedTasks
overdueTasks
upcomingDeadlines
recentActivity

MongoDB aggregation may be used where appropriate.

16. Authentication Middleware

Protected endpoints require authentication.

Request flow:

Request
    ↓
Authentication Middleware
    ↓
Authenticated?
    ├── No → 401 Unauthorized
    │
    └── Yes
         ↓
      Continue

The authenticated user should be available to subsequent backend layers.

17. Authorization

Authentication determines:

Who is the user?

Authorization determines:

What can the user do?

For project-specific operations:

Authenticated User
        ↓
Find project membership
        ↓
Determine role
        ↓
Check permission
        ↓
Allow / Deny

Project roles:

OWNER
ADMIN
MEMBER
VIEWER

Detailed permission rules will be implemented centrally rather than duplicated throughout controllers.

18. Request Validation

Incoming data must be validated before business logic is executed.

General flow:

Request
    ↓
Authentication
    ↓
Authorization
    ↓
Validation
    ↓
Controller
    ↓
Service
    ↓
Database

Validation should cover:

Required fields
Field types
String lengths
Enum values
ObjectId validity
Date validity
File restrictions
Business-specific constraints
19. Controller and Service Architecture

Routes should remain thin.

The backend follows:

Route
   ↓
Middleware
   ↓
Controller
   ↓
Service
   ↓
Model
   ↓
MongoDB
Routes

Define API endpoints.

Middleware

Handle cross-cutting concerns such as:

Authentication
Authorization
Validation
Rate limiting
Controllers

Handle HTTP requests and responses.

Services

Contain business logic.

Models

Define database schemas and database interaction.

20. Error Handling

The backend will use centralized error handling.

Errors should return a consistent format.

Success
{
    "success": true,
    "data": {}
}
Error
{
    "success": false,
    "message": "You do not have permission to perform this action.",
    "code": "FORBIDDEN"
}

Important HTTP status codes:

200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error
21. Real-Time Architecture

REST remains responsible for persistent operations.

Socket.IO handles real-time communication.

Example:

User A
   │
   │ PATCH task
   ↓
Express API
   ↓
Task Service
   ↓
MongoDB
   ↓
Activity
   ↓
Socket.IO Event
   ↓
Project Room
   ├── User B
   └── User C

Clients should receive important updates without requiring a page refresh.

22. Socket.IO Project Rooms

Connected users will join project-specific rooms.

Conceptually:

Project A
├── User 1
├── User 2
└── User 3

Project B
├── User 4
└── User 5

An event occurring in Project A should only be broadcast to users who are currently participating in Project A.

23. Real-Time Events

Initial real-time events may include:

task:created
task:updated
task:deleted
task:status-changed

comment:created
comment:deleted

member:added
member:removed
member:role-updated

project:updated

notification:created

activity:created

file:uploaded
file:deleted

The exact event naming convention may be refined during implementation.

24. API Security Principles

The API must:

Authenticate protected requests.
Authorize project-level operations.
Validate all incoming data.
Never trust client-side permissions.
Protect sensitive environment variables.
Restrict file uploads.
Apply appropriate CORS rules.
Apply rate limiting where appropriate.
Use secure authentication practices.
Avoid exposing sensitive user information.
25. API Design Principles

DevFlow's API should prioritize:

Consistency.
Clear resource naming.
Proper HTTP methods.
Validation.
Centralized authorization.
Consistent error responses.
Separation of controllers and business logic.
Pagination for potentially large resources.
Security by default.
Extensibility.
26. API Structure

The initial API structure is:

/api/v1
│
├── auth
│   ├── register
│   ├── login
│   ├── logout
│   └── me
│
├── users
│
├── projects
│   ├── :projectId
│   ├── :projectId/members
│   ├── :projectId/invitations
│   ├── :projectId/tasks
│   ├── :projectId/files
│   ├── :projectId/activity
│   └── :projectId/calendar
│
├── tasks
│
├── comments
│
├── invitations
│
├── notifications
│
├── files
│
└── dashboard
27. API Evolution

The API is versioned using:

/api/v1

Breaking changes in the future can be introduced through:

/api/v2

without immediately breaking existing clients.

28. Important Architectural Rule

REST APIs are responsible for persistent application operations.

Socket.IO is responsible for real-time communication.

The two systems complement each other and should not be treated as replacements for one another.

REST
 ↓
Persistent state changes

Socket.IO
 ↓
Real-time state synchronization