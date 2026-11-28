# Mentora Design Restyle — PROGRESS

**Branch:** style (created from work)
**Start:** Nov 28, 2026

## Project Status

| Етап | Статус | Notes |
|------|--------|-------|
| **0. Base** | ✅ Done | Branch: style, design/ imported, server on 3001, screenshots ready |
| **1. Theme** | ✅ Done | Light theme: Material Design 3 colors, Google Fonts (Newsreader, IBM Plex Sans, JetBrains Mono) |
| **2. UI Components** | ✅ Done | Button, Card, Badge, Modal, Input, Select, Avatar, Ring, Bar—all light theme |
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

## Completed Commits

1. **Etap 0:** Base setup (branch, design/, screenshots)
2. **Etap 1:** Theme — globals.css light theme + Google Fonts
3. **Etap 2:** UI Components — ui.tsx light theme for all components

## Next Steps (Etap 3+)

1. Restyle /student (Today) page — match design/today_mentora/screen.png
2. Restyle /student/tutor, /student/assignments, /student/practice
3. Restyle teacher pages
4. Final verification at 1440px & 390px viewports
5. All routes tested and functional

## Remaining Issues

- SVG logo color (#8b7bff) — need to update to match accent (#1b4332)
- Need to verify Shell.tsx and other large components for light theme compatibility
- May need modal/dropdown refinements after testing real page layouts
