# DevFlow — Database Design

## 1. Database Overview

DevFlow uses MongoDB as its primary persistent database.

The database is designed around projects as the central entity, with users, tasks, team memberships, comments, activities, notifications, files, and invitations connected to projects.

The initial database consists of the following collections:

- users
- projects
- project_members
- invitations
- tasks
- comments
- activities
- notifications
- files

---

# 2. Users

The `users` collection stores DevFlow user accounts.

## Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Unique user identifier |
| `name` | String | Yes | User's display name |
| `email` | String | Yes | Unique login email |
| `password` | String | Yes | Hashed password |
| `avatar` | String | No | Profile image URL |
| `bio` | String | No | User profile description |
| `createdAt` | Date | Yes | Account creation time |
| `updatedAt` | Date | Yes | Last account update |

## Constraints

- Email must be unique.
- Email should be normalized.
- Password must be securely hashed.
- Password must never be returned in normal API responses.

## Indexes

- Unique index on `email`.

---

# 3. Projects

The `projects` collection stores project workspaces.

## Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Project identifier |
| `name` | String | Yes | Project name |
| `description` | String | No | Project description |
| `owner` | ObjectId | Yes | Reference to users |
| `status` | Enum | Yes | Current project status |
| `startDate` | Date | No | Project start date |
| `deadline` | Date | No | Project deadline |
| `createdAt` | Date | Yes | Creation time |
| `updatedAt` | Date | Yes | Last update time |

## Project Status

Allowed values:

- `PLANNING`
- `ACTIVE`
- `ON_HOLD`
- `COMPLETED`
- `ARCHIVED`

## Relationships

```text
Project
   └── owner → User