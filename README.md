<div align="center">

<img src="public/turtle-logo.png" alt="AlawiGAT Logo" width="112" />

# AlawiGAT

**Outpace the Qiyas Clock.**

A high-speed, Neo-Brutalist General Aptitude Test (GAT) preparation workspace built for students targeting 95+ across Quantitative and Verbal reasoning.

![Version](https://img.shields.io/badge/version-v3.4.0-00E676?style=for-the-badge&labelColor=0D120F)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)

</div>

---

## Core Modules

| Icon | Module | Description |
| :---: | :--- | :--- |
| <img src="public/icons/learn.png" alt="Learn Studio" width="40" /> | **Learn Studio** | Structured **Track > Chapter > Lesson** curriculum with **6 Quantitative chapters (18 lessons)** and **4 Verbal chapters (10 lessons)**, KaTeX formula breakdowns, Qiyas trap warnings, guided walkthroughs, and interactive concept labs. |
| <img src="public/icons/drill.png" alt="Targeted Practice" width="40" /> | **Targeted Practice** | Topic-filtered drills backed by **1,636+ curated GAT questions**, full KaTeX rendering, bold keyword highlights, a split-pane Reading Comprehension reader, and an interactive scratchpad. |
| <img src="public/icons/mock.png" alt="Mock Exam Arena" width="40" /> | **Mock Exam Arena** | Realistic Qiyas simulation format featuring **11 Quantitative + 13 Verbal** evenly distributed questions under live exam pacing. |
| <img src="public/icons/diagnostic.png" alt="Adaptive Diagnostic" width="40" /> | **Adaptive Diagnostic** | 12-question adaptive placement test that adjusts difficulty in real time, diagnoses pacing and weak topics, and generates a personalized **7-Day Focus Plan**. |
| <img src="public/icons/stats.png" alt="Analytics" width="40" /> | **Analytics** | Topic mastery breakdown, accuracy trends, and question-level pacing telemetry. |
| <img src="public/icons/desk.png" alt="Study Desk" width="40" /> | **Study Desk** | Central student dashboard tracking readiness, daily streaks, saved vaults, and quick launches. |
| <img src="public/icons/discord.png" alt="Community" width="40" /> | **Discord Community** | Direct integration with the AlawiGAT student study community for daily questions and peer discussion. |

---

## Visual Identity & Mascot System

AlawiGAT pairs a bold Neo-Brutalist interface with custom borderless mascot illustrations and crisp spring physics:

<div align="center">

| <img src="public/mascots/turtle-study.png" alt="Study Turtle" width="84" /> | <img src="public/mascots/turtle-speed.png" alt="Speed Turtle" width="84" /> | <img src="public/mascots/turtle-trophy.png" alt="Trophy Turtle" width="84" /> |
| :---: | :---: | :---: |
| **Learn Studio** | **Speedrun Drills** | **Diagnostic & Milestones** |

</div>

---

## Frontend Architecture

```text
alawigat/
├── public/
│   ├── icons/                  # Custom navigation & module icon pack
│   ├── mascots/                # Custom turtle mascot states
│   └── turtle-logo.png         # Primary borderless brand mark
├── src/
│   ├── app/
│   │   ├── arena/              # Mock Exam Arena (11 Quant + 13 Verbal)
│   │   ├── analytics/          # Mastery & pacing analytics views
│   │   ├── dashboard/          # Student Study Desk
│   │   ├── diagnostic/         # Adaptive Diagnostic & 7-Day Focus Plan
│   │   ├── foundation/         # Learn Studio (Chapters & Interactive Labs)
│   │   ├── login/              # Authentication & onboarding entry
│   │   ├── onboarding/         # Target score & study goal setup
│   │   ├── practice/           # Drill Studio & split-pane RC reader
│   │   ├── privacy/            # Privacy Policy
│   │   ├── settings/           # Theme, whiteboard & account preferences
│   │   ├── terms/              # Terms of Service
│   │   └── vault/              # Saved & flagged question review vault
│   ├── components/
│   │   ├── exam/               # QuestionView, ComparisonCard, SolutionWalkthrough
│   │   ├── foundation/         # Interactive Concept Labs
│   │   ├── geometry/           # Vector diagrams & UniversalFigure renderer
│   │   ├── layout/             # AppShell, navigation & responsive drawers
│   │   ├── learn/              # TeachingStepCard, Quiz & Bank Practice blocks
│   │   ├── math/               # KaTeX & rich formatting renderer
│   │   └── ui/                 # Neo-Brutalist buttons, motion & mascot components
│   ├── context/                # Client-side lesson & question state providers
│   ├── data/
│   │   └── curriculum/         # Structured Quant (Ch 1-6) & Verbal (Ch 1-4) lessons
│   └── types/                  # Shared TypeScript definitions
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Local Development

### Prerequisites

- **Node.js** 20+
- **npm** 10+

### Quick Start

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Type-check and build for production
npx tsc --noEmit
npm run build
```

Open `http://localhost:3000` in your browser.

---

## Release Notes

### `v3.4.0`
- **Learn Studio Overhaul**: Rebuilt `/foundation` into a strict **Track > Chapter > Lesson** hierarchy (`Quant` Chapters 1 to 6, `Verbal` Chapters 1 to 4; 28 structured lessons total), removed the `All` and `Reference` tabs, and introduced cohesive `TeachingStepCard`, `GuidedWalkthroughCard`, `LessonQuizCard`, and live `LessonBankPractice` modules.
- **Expanded Question Bank**: Added **631 newly verified Quantitative & Verbal questions**, bringing the curated bank to **1,636+ items** with normalized `columnA` / `columnB` comparison cards and passage-backed Reading Comprehension sets.
- **Adaptive Diagnostic Experience**: Added a clear congratulations score summary and a live multi-stage report generation progress view while building the personalized 7-day study roadmap.
- **Zero Odd-One-Out Content**: Removed all Relationship & Difference / odd-one-out lessons and items in alignment with current exam formats.

### `v3.3.0`
- Introduced the dedicated split-pane **Reading Comprehension** layout with paragraph highlighting.
- Added full `**bold**` inline markdown support inside KaTeX math text rendering.

### `v3.2.0`
- Full **Neo-Brutalist UI** redesign with custom icon pack, borderless turtle mascot system, 10-variant `BrutalButton` library, and smooth spring-driven transitions.

---

## Credits

Created and maintained by **Ali Abu Harrah** ([@vexcorez](https://github.com/vexcorez)).

Built with precision for students preparing for the Saudi Qiyas General Aptitude Test.
