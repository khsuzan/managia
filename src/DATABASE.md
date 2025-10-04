# Database Integration

This project management dashboard uses **Supabase** as its backend database for centralized data management.

## Architecture

The application follows a three-tier architecture:
- **Frontend**: React + TypeScript
- **Server**: Supabase Edge Functions (Hono web server)
- **Database**: Supabase KV Store

## Data Structure

All data is stored in Supabase's key-value store with the following prefixes:

- `project:*` - Project data (phases, tasks, timelines)
- `team-member:*` - Team member information
- `monthly-goal` - Monthly revenue target

## API Endpoints

The backend server exposes the following REST API endpoints:

### Projects
- `GET /projects` - Get all projects
- `GET /projects/:id` - Get single project
- `POST /projects` - Create new project
- `PUT /projects/:id` - Update project
- `DELETE /projects/:id` - Delete project

### Team Members
- `GET /team-members` - Get all team members
- `POST /team-members` - Create new team member
- `PUT /team-members/:id` - Update team member
- `DELETE /team-members/:id` - Delete team member

### Monthly Goal
- `GET /monthly-goal` - Get monthly revenue goal
- `PUT /monthly-goal` - Update monthly goal

## Features

✅ **Persistent Storage**: All changes are automatically saved to the database
✅ **Real-time Sync**: Data is consistent across all pages (Dashboard, Projects, etc.)
✅ **Auto-initialization**: Mock data is loaded on first run if database is empty
✅ **Error Handling**: Graceful fallback to mock data if database is unavailable

## Data Flow

1. On app load, data is fetched from Supabase
2. If database is empty, mock data is automatically seeded
3. All CRUD operations (Create, Update, Delete) persist to database
4. Local state is updated only after successful database operations
5. Toast notifications confirm successful operations

## Notes

- All data sharing between Dashboard and Projects pages happens through the centralized database
- The monthly goal setting is persisted and available across sessions
- Project statuses (active, completed, paused, cancelled) are tracked in the database
- Phase statuses (not-started, in-progress, offer-sent, paused, completed) are preserved

## Development

The database logic is split across:
- `/lib/api.ts` - Frontend API client
- `/supabase/functions/server/routes.tsx` - Backend API routes
- `/supabase/functions/server/kv_store.tsx` - Database abstraction layer (protected)
