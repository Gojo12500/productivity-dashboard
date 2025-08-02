# Productivity Dashboard

A comprehensive Next.js productivity web app with Supabase authentication and database integration, featuring Row Level Security (RLS) for user-specific data management.

## Features

- **User Authentication**: Secure login/signup with Supabase Auth
- **Journaling**: Daily reflection and thought capture
- **Study Tracker**: Organize and track study tasks with progress monitoring
- **Health Tracker**: Monitor daily steps, water intake, and sleep
- **Pomodoro Timer**: Focus sessions with session tracking
- **Row Level Security**: Users can only access their own data
- **TypeScript**: Full type safety throughout the application
- **Responsive Design**: Modern UI with Tailwind CSS

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS, shadcn/ui components
- **State Management**: React hooks with custom data fetching

## Database Schema

### Tables with RLS Policies

All tables include Row Level Security (RLS) policies that ensure users can only access their own data:

#### `journal_entries`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to profiles)
- `title` (TEXT, nullable)
- `content` (TEXT, required)
- `entry_date` (DATE, default: current date)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `study_tasks`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to profiles)
- `title` (TEXT, required)
- `description` (TEXT, nullable)
- `subject` (TEXT, nullable)
- `status` (TEXT, default: 'pending')
- `due_date` (DATE, nullable)
- `completed_at` (TIMESTAMP, nullable)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `health_metrics`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to profiles)
- `metric_date` (DATE, unique per user)
- `steps` (INTEGER, default: 0)
- `water_intake_ml` (INTEGER, default: 0)
- `sleep_hours` (NUMERIC(4,2), default: 0.0)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `pomodoro_sessions`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to profiles)
- `session_date` (DATE)
- `sessions_completed` (INTEGER)
- `total_focus_time` (INTEGER, minutes)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

#### `productivity_stats`
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key to profiles)
- `date` (DATE)
- `journal_entries` (INTEGER)
- `study_tasks_completed` (INTEGER)
- `pomodoro_sessions` (INTEGER)
- `health_metrics_logged` (INTEGER)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## RLS Policies

Each table has comprehensive RLS policies:

```sql
-- Example for journal_entries
CREATE POLICY "Users can view own journal entries" ON journal_entries
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own journal entries" ON journal_entries
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own journal entries" ON journal_entries
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own journal entries" ON journal_entries
  FOR DELETE USING (auth.uid() = user_id);
```

## Project Structure

```
productivity-dashboard/
├── actions/                 # Server actions for data operations
├── app/                    # Next.js app router pages
├── components/             # Reusable UI components
│   ├── dashboard/         # Dashboard-specific components
│   └── ui/               # shadcn/ui components
├── hooks/                 # Custom React hooks
├── lib/                   # Utility libraries
│   ├── auth/             # Authentication logic
│   ├── services/         # Data service layer
│   ├── supabase/         # Supabase client configuration
│   └── types.ts          # TypeScript interfaces
├── scripts/              # Database migration scripts
└── styles/               # Global styles
```

## Key Components

### Data Service Layer (`lib/services/data-service.ts`)

Centralized data fetching with proper error handling and TypeScript types:

```typescript
export class DataService {
  static async getJournalEntries(userId: string, limit?: number): Promise<ApiResponse<JournalEntry[]>>
  static async getStudyTasks(userId: string, status?: string): Promise<ApiResponse<StudyTask[]>>
  static async getHealthMetrics(userId: string, startDate?: string, endDate?: string): Promise<ApiResponse<HealthMetric[]>>
  // ... more methods
}
```

### Custom Hooks (`hooks/use-data.ts`)

React hooks for data fetching with authentication checks:

```typescript
export function useJournalEntries(options: UseDataOptions = {})
export function useStudyTasks(options: UseDataOptions = {})
export function useHealthMetrics(options: UseDataOptions = {})
export function useDashboardSummary()
```

### Authentication Guard (`hooks/use-auth-guard.ts`)

Protects routes and provides authentication state:

```typescript
export function useProtectedRoute(redirectTo?: string)
export function useGuestRoute(redirectTo?: string)
export function useOptionalAuth()
```

### Reusable Components (`components/dashboard/data-display.tsx`)

Consistent UI components for data display:

```typescript
export function LoadingSpinner({ message?: string })
export function ErrorDisplay({ error, onRetry })
export function EmptyState({ title, description, action })
export function JournalEntryCard({ entry, onView })
export function StudyTaskCard({ task, onStatusChange, onDelete })
export function HealthMetricCard({ metric })
export function DataList<T>({ data, loading, error, onRetry, emptyMessage, renderItem })
export function StatsCard({ title, value, description, icon, trend })
```

## Environment Setup

Create a `.env.local` file with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Setup

1. Run the SQL scripts in the `scripts/` directory in order:
   - `001_create_profiles_table.sql`
   - `002_fix_auth_schema.sql`
   - `003_create_journal_entries_table.sql`
   - `004_create_study_tracker_table.sql`
   - `005_create_health_metrics_table.sql`

2. Enable Row Level Security on all tables
3. Create RLS policies for each table

## Usage Examples

### Fetching User Data

```typescript
// In a component
const { entries, loading, error, refetch } = useJournalEntries({ limit: 10 })

if (loading) return <LoadingSpinner />
if (error) return <ErrorDisplay error={error} onRetry={refetch} />
if (entries.length === 0) return <EmptyState title="No entries" description="Start writing!" />

return (
  <div>
    {entries.map(entry => (
      <JournalEntryCard key={entry.id} entry={entry} />
    ))}
  </div>
)
```

### Protected Routes

```typescript
// In a page component
export default function DashboardPage() {
  const { user, isUsingMockAuth } = useProtectedRoute()
  
  if (!user && !isUsingMockAuth) {
    return <LoadingSpinner message="Checking authentication..." />
  }
  
  return <DashboardContent />
}
```

### Server Actions

```typescript
// In actions/journal.ts
export async function saveJournalEntry(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { success: false, message: "User not authenticated." }
  }

  // Insert with user_id for RLS
  const { data, error } = await supabase
    .from("journal_entries")
    .insert({
      user_id: user.id,
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      entry_date: formData.get("entryDate") as string,
    })
    .select()
    .single()

  return { success: !error, message: error?.message || "Entry saved!", data }
}
```

## Security Features

1. **Row Level Security (RLS)**: All database queries are automatically filtered by user_id
2. **Authentication Guards**: Routes are protected with proper redirects
3. **Type Safety**: Full TypeScript coverage prevents type-related bugs
4. **Error Handling**: Comprehensive error handling with user-friendly messages
5. **Mock Mode**: Demo mode for development without database setup

## Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Run linting
pnpm lint
```

## Contributing

1. Follow the existing code structure and patterns
2. Use TypeScript for all new code
3. Implement proper error handling
4. Add appropriate loading states
5. Test with both authenticated and mock modes

## License

MIT License - see LICENSE file for details 