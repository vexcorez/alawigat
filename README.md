<div align="center">

<img src="public/turtle-logo.png" alt="AlawiGAT Logo" width="108" />

# AlawiGAT

**Outpace the Qiyas Clock.**

A focused preparation platform for the Saudi Qiyas General Aptitude Test across Quantitative and Verbal reasoning.

![Version](https://img.shields.io/badge/version-v3.4.0-00E676?style=for-the-badge&labelColor=0D120F)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)

</div>

---

## Core Modules

| Icon | Module | Overview |
| :---: | :--- | :--- |
| <img src="public/icons/learn.png" alt="Learn Studio" width="38" /> | **Learn Studio** | Structured curriculum organized into **6 Quantitative chapters (18 lessons)** and **4 Verbal chapters (10 lessons)** with worked walkthroughs and interactive concept labs. |
| <img src="public/icons/drill.png" alt="Practice" width="38" /> | **Practice** | Topic-based question drills with KaTeX math rendering, split-pane Reading Comprehension, and an integrated scratchpad. |
| <img src="public/icons/mock.png" alt="Mock Exams" width="38" /> | **Mock Exam Arena** | Timed Qiyas-style mock exams balanced at **11 Quantitative + 13 Verbal** questions. |
| <img src="public/icons/diagnostic.png" alt="Diagnostic" width="38" /> | **Adaptive Diagnostic** | 12-question adaptive placement test with score breakdown and a 7-day study roadmap. |
| <img src="public/icons/stats.png" alt="Analytics" width="38" /> | **Analytics** | Topic accuracy breakdown, pacing metrics, and progress tracking. |
| <img src="public/icons/desk.png" alt="Study Desk" width="38" /> | **Study Desk** | Central dashboard for streaks, readiness, and quick module access. |
| <img src="public/icons/discord.png" alt="Community" width="38" /> | **Community** | Integrated Discord study community for daily questions and peer review. |

---

## Question Bank

**1,636** verified questions across Quantitative and Verbal tracks.

| Track | Count | Topics |
| :--- | :---: | :--- |
| **Quantitative** | **976** | Algebra (`335`), Geometry (`268`), Arithmetic (`180`), Statistics (`68`), Comparisons (`45`), Ratios & Proportions (`29`), Foundations (`29`), Probability (`22`) |
| **Verbal** | **660** | Analogies (`310`), Contextual Error (`175`), Sentence Completion (`115`), Reading Comprehension (`60`) |
| **Total** | **1,636** | |

---

## Architecture

```text
alawigat/
├── public/
│   ├── icons/                  # Module icon pack
│   └── turtle-logo.png         # Primary brand mark
├── src/
│   ├── app/
│   │   ├── analytics/          # Performance & pacing views
│   │   ├── arena/              # Timed mock exams
│   │   ├── dashboard/          # Study Desk
│   │   ├── diagnostic/         # Adaptive diagnostic & roadmap
│   │   ├── foundation/         # Learn Studio (chapters & labs)
│   │   ├── login/              # Sign-in & registration
│   │   ├── onboarding/         # Goal setup
│   │   ├── practice/           # Topic drills & reading layout
│   │   ├── privacy/            # Privacy Policy
│   │   ├── settings/           # Preferences
│   │   ├── terms/              # Terms of Service
│   │   └── vault/              # Saved questions
│   ├── components/
│   │   ├── exam/               # Question views, comparisons & walkthroughs
│   │   ├── foundation/         # Interactive concept labs
│   │   ├── geometry/           # Vector diagrams
│   │   ├── layout/             # App shell & navigation
│   │   ├── learn/              # Lesson blocks & checks
│   │   ├── math/               # Math formatting renderer
│   │   └── ui/                 # Design system primitives
│   ├── context/                # Client state providers
│   ├── data/
│   │   └── curriculum/         # Quantitative & Verbal curriculum data
│   └── types/                  # TypeScript definitions
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Release Notes

### `v3.4.0`
- Rebuilt Learn Studio into sequential **Quantitative (Ch. 1 to 6)** and **Verbal (Ch. 1 to 4)** tracks with 28 structured lessons and passage-backed comprehension checks.
- Expanded the question bank to **1,636 verified questions** (`976 Quantitative`, `660 Verbal`).
- Added live staged report generation progress to the Adaptive Diagnostic results view.

### `v3.3.0`
- Added the split-pane Reading Comprehension layout and enhanced inline formatting inside math expressions.

### `v3.2.0`
- Introduced the Neo-Brutalist interface, custom module icon pack, and updated motion system.

---

## Credits

Created and maintained by **Ali Abu Harrah** ([@vexcorez](https://github.com/vexcorez)).
