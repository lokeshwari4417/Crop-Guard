# CropGuard — Deployment Guide

## 1. Local Development
```bash
npm install
npm run dev
```

## 2. Production Build
```bash
npm test
npm run build
npm run preview
```

## 3. GitHub Setup
1. Initialize Git (if not already initialized) and verify `.gitignore` excludes `node_modules/`, `dist/`, and `ml-training/dataset/`.
2. Commit and push to your GitHub repository.

## 4. Vercel Deployment
1. Log in to [Vercel](https://vercel.com/) and click **Add New Project**.
2. Import your GitHub repository.
3. Confirm settings:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. `vercel.json` automatically rewrites all client-side routes (`/(.*)`) to `/index.html` so direct navigation and page refreshes on routes like `/soil-analyzer` or `/reports` work without 404 errors.
5. If you have exported a trained TensorFlow.js model to `public/models/plant_disease/`, ensure `model.json`, `.bin` shards, and `class_indices.json` are committed so Vercel serves them statically at `/models/plant_disease/`.
