# Personal Dashboard

A local My assistant personal dashboard built with Next.js, Prisma, and SQLite.

## Getting Started

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production (PM2)

Install PM2 globally first if you don't have it:
```bash
npm install -g pm2
```

The app runs via PM2 as a systemd service (`pm2-adm1.service`) started at boot.

```bash
npm run build                              # build Next.js
pm2 restart my-assistant-app                # restart the PM2 process
```

To start from scratch with PM2:

```bash
npm run build
pm2 start npm --name "my-assistant-app" -- run start
pm2 save                                   # save so pm2 resurrect restores it
```

## Pages

| Page      | URL                        | Description                  |
|-----------|----------------------------|------------------------------|
| Dashboard | http://localhost:3000/      | Overview: stats, today tasks |
| Tasks     | http://localhost:3000/tasks | Task management              |
| Goals     | http://localhost:3000/goals | Goal tracking with progress  |
| Notes     | http://localhost:3000/notes | Markdown notes with tags     |

## Tech Stack

- **Framework**: Next.js 16 (React 19)
- **Database**: SQLite via Prisma ORM
- **Styling**: Tailwind CSS

## Project Structure

```
src/
├── app/          # Pages (server + client components)
├── components/   # Shared UI components
├── lib/          # Server actions, Prisma client
└── generated/    # Auto-generated Prisma client
prisma/
└── schema.prisma # Data models
```

## Learn More

See [DOCUMENTATION.md](./DOCUMENTATION.md) for detailed functional docs.
