# Mentora Design Restyle — PROGRESS

**Branch:** style (created from work)
**Start:** Nov 28, 2026

## Project Status

| Етап | Статус | Notes |
|------|--------|-------|
| **0. Base** | ✅ Done | Branch created, design/ imported, server on 3001, before-screenshots taken |
| **1. Theme** | ✅ Done | Light theme applied: Material Design 3 colors, Google Fonts, light mode |
| **2. Common Components** | ⏳ Pending | Menu, header, buttons, cards, tabs, badges, modals |
| **3. Today (/student)** | ⏳ Pending | Main dashboard page |
| **4. Other Pages** | ⏳ Pending | tutor, assignments, practice, teacher section |

## Routes to Restyle

### Primary (with design mackets):
- `/student` — Today page (design/today_mentora/)
- `/student/tutor` — Tutor page (design/tutor_mentora/)
- `/student/assignments` — Assignments page (design/assignments_mentora/)
- `/student/practice` — Practice page (design/practice_mentora/)

### Secondary (auto-style from components):
- `/` — Landing page
- `/student/focus`
- `/student/library`, `/student/library/deck/[id]`, `/student/library/map/[id]`
- `/student/progress`
- `/student/roadmap`
- `/student/practice/quiz/[id]`, `/student/practice/review`
- `/teacher/` and all teacher routes

## Current Working State

✅ Server running on http://localhost:3001
✅ Build succeeds  
✅ Light theme applied globally (globals.css)
✅ Fonts imported: IBM Plex Sans, Newsreader, JetBrains Mono
✅ Colors updated to Material Design 3 light palette
✅ Screenshots before/after theme: `.screenshots-before`, `.screenshots-after-theme`

## Theme Changes (Etap 1)

**Colors:**
- Background: #f9f9f7 (light cream)
- Text: #1a1c1b (dark ink)
- Accent: #1b4332 (academic green)
- Secondary: #3a674f (forest green)
- Lines: #e5e2dc, #dcd8d0 (ruled ledger style)

**Typography:**
- Headlines: Newsreader (serif, editorial)
- Body: IBM Plex Sans (legible, modern)
- Technical: JetBrains Mono (code, labels)

**Border Radius:** 4px default, 8px for large containers

## Next Steps

1. Take "before" screenshots of key pages
2. Read theme from design code.html files
3. Update globals.css with correct colors/fonts
4. Update common components
5. Restyle Today page with feedback
6. Restyle remaining pages one by one
