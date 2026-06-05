# RingMinder

> It actually calls you back.

A voice-based scheduled reminder service for users without smartphones or internet access. Users call a phone number, authenticate with a PIN, enter a date and time via keypad, and leave a voice message. The system calls them back at the scheduled time and plays the message back.

## Documentation

Full product specification: [`docs/PIF.md`](docs/PIF.md)

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS + shadcn/ui
- Supabase (PostgreSQL, Edge Functions, Auth)
- Twilio Programmable Voice
- Netlify (admin UI hosting)

## Status

In development.

## Recent Admin UI Updates

- Detail and form screens now stack cleanly on mobile and narrow widths instead of compressing side rails or action rows.
- Dense admin tables now use a mobile-specific treatment that keeps the core columns visible and folds secondary metadata into the primary cells.
- `Reminders` and `Users` now use row-selectable list navigation instead of per-row action menus on the table itself.
- Desktop layouts and workflows were preserved; the responsive pass was intentionally UI-only.

## Follow-Up Notes

- `Call Log` remains desktop-first for real diagnostics. Mobile keeps the compact readable layout, but does not currently restore a mobile copy action for Twilio SID values.
- The main Vite client bundle still triggers the large-chunk warning during `npm run build`. A separate code-splitting pass is the right follow-up rather than mixing that work into the responsive merge.
