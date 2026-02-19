# SmartMarks – Real-Time Bookmark Manager

A secure, real-time bookmark management application built using **Next.js (App Router)** and **Supabase**.

This project allows users to authenticate with Google, save bookmarks privately, organize them using tags, and experience real-time updates across devices.

---

## 🚀 Live Demo
 
🔗 GitHub Repo: https://github.com/ramyamuddala/Smart_Bookmark_App.git

---

## 🧠 Overview

SmartMarks is a modern bookmark manager that demonstrates:

- Secure authentication
- Row-Level Security (RLS)
- Real-time database updates
- Clean and responsive UI
- Tag-based grouping
- Dark mode support
- Animated UI interactions

The goal was to create a scalable and privacy-focused bookmarking system.

---

## 🏗️ Tech Stack

- **Next.js 16 (App Router)**
- **Supabase (Auth + Database + Realtime)**
- **PostgreSQL**
- **Tailwind CSS**
- **Framer Motion (animations)**
- **Lucide Icons**

---

## 🔐 Authentication & Privacy

Authentication is handled using **Supabase Google OAuth**.

Each bookmark is linked to the authenticated user via `user_id`.

To ensure privacy:

- Row Level Security (RLS) is enabled on the `bookmarks` table.
- Policies enforce:

```sql
SELECT: auth.uid() = user_id
INSERT: auth.uid() = user_id
DELETE: auth.uid() = user_id
