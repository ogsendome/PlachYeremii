# Mentora Design Restyle — PROGRESS

**Branch:** style (created from work)
**Start:** Nov 28, 2026

## Project Status

| Етап | Статус | Notes |
|------|--------|-------|
| **0. Base** | ✅ Done | Branch created, design/ imported, server on 3001, before-screenshots taken |
| **1. Theme** | 🔄 In Progress | Updating globals.css with light theme colors/fonts |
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
✅ All routes accessible
✅ No CSS/styling applied yet — using default Tailwind colors

## Next Steps

1. Take "before" screenshots of key pages
2. Read theme from design code.html files
3. Update globals.css with correct colors/fonts
4. Update common components
5. Restyle Today page with feedback
6. Restyle remaining pages one by one
