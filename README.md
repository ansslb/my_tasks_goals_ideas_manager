# Personal Dashboard

A local My assistant personal dashboard built with Next.js, Prisma, and SQLite.

## Getting Started
# Install on Ubuntu

```bash
# 1. System build tools (safe, official Ubuntu repos)
sudo apt-get update
sudo apt-get install -y build-essential python3

# 2. Node.js via nvm (if not already installed)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
# reload shell, then:
nvm install 22
nvm use 22

# 3. PM2 (goes in ~/.nvm, no sudo)
npm install -g pm2

# 4. Clone and install project dependencies
cd /path/to/project
npm install

# 5. Generate Prisma client
npx prisma generate

# 6. Build
npm run build

# 7. Start with PM2
pm2 start npm --name notion-like-app -- run start

# 8. (Optional) PM2 auto-start on boot
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $USER --hp /home/$USER
pm2 save
```

## After code changes

```bash
npm run build && pm2 restart notion-like-app
```

## Prerequisites check

| What | Check command |
|------|--------------|
| Node | `node --version` (needs ≥ 18.17) |
| npm | `npm --version` |
| Build tools | `gcc --version` |
| PM2 | `pm2 --version` |

## Screenshots

![Dashboard](img1.png)
![Tasks](img2.png)

See [DOCUMENTATION.md](./DOCUMENTATION.md) for detailed functional docs.
