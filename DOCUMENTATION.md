# Personal Dashboard - Functionalities Documentation

A My assistant personal productivity app built with Next.js, Prisma, and SQLite.

## Starting the Server

### Development
```bash
npm run dev        # starts Next.js dev server on http://localhost:3000
```

### Production (PM2)
The app is managed by PM2 and auto-starts at boot via `pm2-adm1.service`.

```bash
npm run build                              # production build
pm2 restart my-assistant-app                # restart (after build)
```

First-time PM2 setup:
```bash
npm run build
pm2 start npm --name "my-assistant-app" -- run start
pm2 save                                   # persist for boot resurrect
```

---

## Tech Stack

- **Framework**: Next.js 16 (React 19)
- **Database**: SQLite via Prisma ORM
- **Styling**: Tailwind CSS
- **UI**: React Markdown, Sonner (toasts), React Day Picker

---

## Core Modules

### 1. Tasks

**Features:**
- Create, edit, delete tasks
- Priority levels: critical, high, medium, low
- Status workflow: inbox → todo → in_progress → done
- Due date with date picker
- Link tasks to goals
- Search/filter tasks
- Toggle visibility for undated tasks
- View historical tasks (last N months)
- Overdue date highlighting (red for past-due)

**Server Actions:**
| Function | Description |
|----------|-------------|
| `getTasks()` | Fetch all tasks with goals, sorted by creation date |
| `getTodayTasks()` | Fetch non-done tasks due today |
| `createTask(formData)` | Create new task |
| `updateTask(id, formData)` | Update task details |
| `updateTaskStatus(id, status)` | Change task status |
| `updateTaskDueDate(id, date)` | Set/clear due date |
| `deleteTask(id)` | Delete task |

---

### 2. Goals

**Features:**
- Create, edit, delete goals
- Progress tracking (0-100%) with slider
- Auto-status: progress ≥ 100% → "done"
- Categories (many-to-many relationship)
- Create categories inline while editing goals
- View associated tasks within each goal
- Search/filter goals
- Status badges: active, done, paused

**Server Actions:**
| Function | Description |
|----------|-------------|
| `getGoals()` | Fetch all goals with tasks and categories |
| `createGoal(formData)` | Create goal with optional categories |
| `updateGoal(id, formData)` | Update goal details and categories |
| `updateGoalProgress(id, progress)` | Update progress percentage |
| `deleteGoal(id)` | Delete goal |
| `getAllCategories()` | Fetch all categories |
| `createCategory(name)` | Create new category (deduplicates) |

---

### 3. Notes

**Features:**
- Create, edit, delete notes
- Markdown content support (with preview)
- Tags (comma-separated)
- Search by title and content
- Live markdown preview toggle
- Sanitized HTML output (rehype-sanitize)

**Server Actions:**
| Function | Description |
|----------|-------------|
| `getNotes()` | Fetch all notes sorted by creation date |
| `createNote(formData)` | Create note with title, content, tags |
| `updateNote(id, formData)` | Update note |
| `deleteNote(id)` | Delete note |

---

### 4. Dashboard

**Features:**
- Stats overview: Today's Tasks, Active Goals, Total Notes
- Today's task list with priority indicators
- Quick action buttons to add task/goal/note

**Server Actions:**
| Function | Description |
|----------|-------------|
| `getStats()` | Return todayTasks, activeGoals, totalNotes counts |

---

## Data Models

```
Task
├── id: Int (auto-increment)
├── title: String
├── description: String?
├── priority: String (critical/high/medium/low)
├── status: String (inbox/todo/in_progress/done)
├── dueDate: String?
├── createdAt: DateTime
├── updatedAt: DateTime
└── goalId: Int? → Goal

Goal
├── id: Int (auto-increment)
├── title: String
├── description: String?
├── progress: Int (0-100)
├── status: String (active/done/paused)
├── createdAt: DateTime
├── updatedAt: DateTime
├── tasks: Task[]
└── categories: Category[]

Category
├── id: Int (auto-increment)
└── name: String (unique)

Note
├── id: Int (auto-increment)
├── title: String
├── content: String? (Markdown)
├── tags: String?
├── createdAt: DateTime
└── updatedAt: DateTime
```

---

## UI Components

### Sidebar
- Responsive navigation (collapsible on mobile)
- Links: Dashboard, Tasks, Goals, Notes
- Active route highlighting

### Layout
- Dark mode support (via Tailwind `dark:` classes)
- Geist font family
- Toast notifications (Sonner)

---

## Key Behaviors

1. **Path Revalidation**: All mutations trigger `revalidatePath()` for relevant routes
2. **Optimistic Updates**: Client components update local state immediately after server action success
3. **Form Validation**: Title is required for all entities
4. **Search**: Client-side filtering by title (Tasks, Goals) or title+content (Notes)
5. **Date Filtering**: Tasks can be filtered by date range or shown with/without dates
