# 🚀 Smart Bookmark App

A full-stack, production-ready bookmark management application built using **Next.js, Supabase, and Tailwind CSS**.

This application allows users to securely save, organize, and manage bookmarks with real-time updates, tag-based grouping, and a modern responsive UI.

---

## 🌍 Live Demo

🔗 https://smartbookmarkmanager-six.vercel.app

---

## 📂 Repository

🔗 https://github.com/ramyamuddala/Smart_Bookmark_App.git


---

# 📌 Overview

The Smart Bookmark App provides:

- Secure Google Authentication
- Private user-based bookmark storage
- Real-time synchronization
- Tag-based grouping
- Animated expand/collapse sections
- Auto title fetching from URLs
- Favicon preview
- Search functionality
- Dark mode toggle
- Stats dashboard

The application is fully deployed and production-ready.

---

# 🛠 Tech Stack

- **Frontend:** Next.js 16 (App Router)
- **Backend & Database:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (Google OAuth)
- **Realtime:** Supabase Realtime subscriptions
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Deployment:** Vercel

---

# 🔐 Authentication & Data Privacy

Authentication is handled using **Google OAuth via Supabase Auth**.

Each bookmark is linked to the authenticated user's `auth.users.id`.

Row Level Security (RLS) is enabled on the `bookmarks` table to enforce strict data isolation.

### RLS Policies Implemented:

- `SELECT`: `auth.uid() = user_id`
- `INSERT`: `auth.uid() = user_id`
- `DELETE`: `auth.uid() = user_id`

This ensures users can only view and modify their own bookmarks.

---

# ⚡ Real-Time Updates

Real-time functionality is implemented using Supabase’s `channel()` API.

```ts
supabase
  .channel('realtime_bookmarks')
  .on('postgres_changes', { event: '*', schema: 'public', table: 'bookmarks' }, ...)
