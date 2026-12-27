# Steadfast — English Speaking Classes

A modern Coaching Attendance & Management web app powered by **React**, **Vite**, **Tailwind CSS**, and **Supabase** (Email Auth, Postgres with Row Level Security, Storage, and Edge Functions).

> *Speak Better. Grow Bigger.*

## Features

### Student Portal
- **Email Login** with automatic role detection (`owner` / `staff` / `student`) and password reset emails
- **Student Menu** with live circular attendance rings (**Theory**, **Presentation**, **Overall**)
- **Attendance Log** filtered by **All Days**, **Theory**, and **Presentation**
- **Class Schedule** (`Mon`–`Sat`) displaying teacher name and lecture topic
- **Documents** inbox receiving batch-targeted PDFs, DOCX, PPTX, images, and notes via Supabase Storage signed URLs
- **Award Ceremony** supporting multiple winners across **Regular Student Award**, **Student of the Month**, and **Speaker Award**
- **Digital ID Card** with staff-managed photo, Branch, Batch, Date of Joining, Batch Duration (plus Extended badge), Phone, and Print/Save support
- **Profile Details**, Postal Detail, Change Password, Share App, Rate App, and Support & Help messaging (all saved in Supabase)

### Staff Portal
- **Mark Attendance** daily by Batch & Date with explicit **Theory Day** vs **Presentation Day** selection
- **Manage Class Schedule** (`Mon`–`Sat`, Teacher Name, Topic Name, Batch)
- **Send Documents** to specific batches or `All Batches` (real cloud uploads via Supabase Storage)
- **Edit Award Ceremony** with multiple winners per category
- **Manage Students & Batches** (Create, Rename, Delete batches with student reassignment; Enroll/Edit students, upload ID card photos, set Date of Joining & Batch Duration, **Extend Batch Duration**)

### Owner Portal
- Everything in **Staff Portal** **plus** an Owner-only **Manage Staff** tab to add, edit, and remove Staff & Owner accounts.
- Includes a self-locking **First-Time Owner Setup** screen on fresh deployments.

## Environment Variables

Create a `.env` file (or add these in Vercel → **Settings → Environment Variables**):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Deploying on Vercel

1. Import this repository in [Vercel](https://vercel.com/new).
2. Add the two environment variables above (`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`).
3. Click **Deploy** — `vercel.json` is already configured for SPA routing.
