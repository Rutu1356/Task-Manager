# TaskFlow — Accessible Task Manager

A responsive task manager built with React + Vite. It is designed around readable typography, strong contrast, keyboard access, and a calm, uncluttered workflow.

## Features

- Create, edit, complete, and delete tasks
- Priority, category, and due-date fields
- Search and filter by status or category
- Dashboard summary and progress indicator
- Persistent browser storage using `localStorage`
- Responsive layout for desktop, tablet, and mobile
- Semantic controls, labels, focus indicators, and reduced-motion support

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy to GitHub + Vercel

1. Create a new repository on GitHub.
2. Extract this ZIP and push the contents to the repository:

   ```bash
   git init
   git add .
   git commit -m "Add TaskFlow task manager"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
   git push -u origin main
   ```

3. Sign in to [Vercel](https://vercel.com/), choose **Add New → Project**, and import the GitHub repository.
4. Vercel should detect Vite automatically. Confirm:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
5. Select **Deploy**. Future pushes to the connected branch will trigger deployments.

`vercel.json` includes a single-page-app rewrite so client-side routes can resolve correctly if routes are added later.

## Data and privacy

Tasks are stored in the current browser's local storage. They are not synced to a server and will not automatically appear on another device or browser. Clearing site data may remove locally stored tasks. For cross-device sync, add an authenticated backend/database before using this app for shared or business-critical information.

## Accessibility notes

The interface uses native form controls, explicit labels, visible keyboard focus, text labels alongside icons, and high-contrast text. Color is not the only way task priority or completion is communicated. The layout also supports reduced-motion preferences.
