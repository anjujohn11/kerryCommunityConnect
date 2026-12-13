# Kerry Parivar Adhyatmika Samithi — Ayyappa Pooja 2027 RSVP App

A lightweight, mobile-first RSVP web application built for **Kerry Parivar Adhyatmika Samithi** for their **Ayyappa Pooja** event on **Friday, 8th January 2027 (6:30 PM onwards)** at **Kielduff Community Centre, Ballymacelligott, County Kerry (Eircode: V92 K061)**.

---

## Features

- **Live Headcount & Attendance Counter:** Real-time headcount calculations specifically tailored for Annadanam (Mahaprasadam) preparation.
- **WhatsApp Integration:** Pre-fills personalized RSVP confirmation messages directly to Event Coordinator **Kishor (`089 263 8379`)**.
- **Dual Poster Switcher:** Toggle dynamically between the *Deep Gold Temple Sanctum Theme* (`poster-dark.jpg`) and the *Traditional Padi Pooja Kerala Theme* (`poster-traditional.jpg`).
- **Calendar & Maps Integration:** 1-tap Google Maps navigation to Kielduff Community Centre (Eircode: `V92 K061`) and 1-tap mobile calendar (`.ics`) download.
- **Deduplication & Multi-Submission Modification Engine:** Allows attendees to freely change their RSVP response or party size anytime; the database automatically updates their record without creating duplicate entries.
- **Host Administration Dashboard:** Hidden PIN-protected panel (`?admin=2027`) to view guest lists, delete entries, and export clean CSV reports.
- **WhatsApp Reminder & Dispatch Tool:** Includes `WhatsApp_Reminder_Dashboard.html` for broadcast dispatching to confirmed attendees with venue directions.
- **Automated Unit Testing:** 19 native unit tests testing phone normalization, casing, deduplication, response updates, and test data filtering (`npm test`).

---

## Project Structure

```text
KerryCommunity/
├── index.html                       # Main RSVP web app
├── WhatsApp_Reminder_Dashboard.html # Broadcast & message update tool
├── rsvp-logic.js                    # Core business logic (CommonJS & browser compatible)
├── test/
│   └── rsvp-logic.test.js          # Unit tests (node:test)
├── supabase-setup.sql               # Supabase database schema & RLS policies
├── package.json                     # NPM scripts (npm test)
├── poster-dark.jpg                  # High-res Deep Gold Temple Sanctum poster
├── poster-traditional.jpg           # High-res Traditional Kerala Art poster
├── poster-preview.jpg               # Open Graph / WhatsApp link preview card
└── README.md
```

---

## Supabase Database Configuration

This project is connected to its own dedicated Supabase instance:
- **Project URL:** `https://sxxehxryslffcfasrlbx.supabase.co`
- **REST Endpoint:** `https://sxxehxryslffcfasrlbx.supabase.co/rest/v1`
- **Table Name:** `public.rsvps`
- **Schema & RLS:** Defined in `supabase-setup.sql`

## Deployment

Hosted on Vercel at [kerryparivar.vercel.app](https://kerryparivar.vercel.app).

---

## Running Unit Tests

Run the test suite locally using Node's native test runner:

```bash
npm test
# or: node --test test/rsvp-logic.test.js
```

---

## Deploying to Vercel & GitHub

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit for Kerry Parivar Ayyappa Pooja RSVP App"
git branch -M main
git remote add origin https://github.com/anjujohn11/kerryCommunityConnect.git
git push -u origin main
```

### 2. Deploy on Vercel
1. Log in to [vercel.com](https://vercel.com) and click **Add New... ➔ Project**.
2. Select your new `kerryCommunityConnect` repository.
3. Leave root directory as `./` and click **Deploy**.
