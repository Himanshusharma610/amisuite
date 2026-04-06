# 🎓 Amity University — Timetable Management System

Professional timetable generator for the Department of Computer Science & Engineering.

---

## ✨ Features

- **Multi-section support** — Generate separate timetables for Sections A, B, C (or more)
- **Multiple faculty per subject** — Assign one or more teachers to any subject
- **Joint classes** — Pin two sections to the same time slot automatically
- **Auto-Library** — All free slots are automatically filled with Library (Self Study)
- **One subject per day** — Scheduler ensures no subject repeats on the same day
- **Clash prevention** — Faculty, room, and section clash detection built-in
- **Print-ready** — Print all section timetables in one click

---

## 📁 Project Structure

```
amity-timetable/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx                          # Entry point
    ├── App.jsx                           # Root component & wizard state
    ├── index.css                         # Tailwind + global styles
    │
    ├── constants/
    │   ├── config.js                     # Days, subject types, step metadata
    │   └── theme.js                      # Amity brand colors, palette
    │
    ├── data/
    │   └── seedData.js                   # Default sample data
    │
    ├── utils/
    │   └── scheduler.js                  # Greedy CSP scheduling algorithm
    │
    ├── hooks/
    │   └── useTimetableGenerator.js      # Custom hook for generate logic
    │
    └── components/
        ├── ui/
        │   ├── Icon.jsx                  # SVG icon library
        │   ├── Primitives.jsx            # Btn, Inp, Sel, Tog, TH, TD
        │   ├── Stepper.jsx               # Wizard progress stepper
        │   └── Header.jsx                # Amity branded header
        │
        ├── steps/
        │   ├── Step1Grid.jsx             # Working days & time slots
        │   ├── Step2MasterData.jsx       # Rooms, subjects, faculty, sections
        │   ├── Step3Workload.jsx         # Workload mapping (multi-faculty, joint)
        │   └── Step4Generate.jsx         # Constraints & generate button
        │
        └── timetable/
            └── WeeklyGrid.jsx            # Weekly timetable grid output
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js 18+ installed

### Steps

```bash
# 1. Enter project folder
cd amity-timetable

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

App will open at **http://localhost:5173**

### Build for production

```bash
npm run build
# Output in /dist folder
```

---

## 🗺️ How to Use

| Step | What to do |
|------|-----------|
| **Step 1** | Set working days (Mon–Fri) and configure daily time slots |
| **Step 2** | Add rooms, subjects, faculty members, and class sections |
| **Step 3** | Map faculty to subjects — assign multiple faculty, set joint classes |
| **Step 4** | Set constraints and click **Generate All Timetables** |

After generation, switch between **Section tabs** to view each section's timetable.

---

## 📖 Scheduler Rules

1. No faculty double-booked across sections in the same slot
2. No room assigned to two classes simultaneously  
3. Same subject appears at most **once per day** per section
4. Joint classes share the **same day + time slot** across sections
5. All remaining free slots are auto-filled with **Library (Self Study)**

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| Language | JavaScript (ES Modules) |
| Icons | Inline SVG (no dependency) |

---

*© Amity University — Timetable Management System · Even Semester 2024–25*
