# PlacePrep AI - Frontend Dashboard

Welcome to the PlacePrep AI frontend repository. This application provides a comprehensive, role-based dashboard system for managing placement and training activities, tailored for both Students and Training & Placement Officers (TPOs).

## Tech Stack & Core Libraries

The application is built on a modern, high-performance web stack:

*   **React (v18):** Core library for UI development.
*   **Vite:** Extremely fast build tool and development server.
*   **TypeScript:** Ensures code reliability with static typing.
*   **Tailwind CSS:** Utility-first framework for responsive and flexible styling.
*   **React Router (v6):** Handles all client-side navigation smoothly.
*   **Shadcn UI (Radix UI + Tailwind):** Powers the core UI components, providing accessible, customizable elements (Dialogs, Dropdowns, etc.).
*   **React Query (@tanstack/react-query):** Robust data fetching and caching capability.
*   **Lucide React:** Beautiful, consistent iconography.
*   **Recharts:** Composable charting for dynamic analytics (e.g., Radar and Bar charts).

## Key Features & Pages

### 👨‍🎓 Student Features
*   **Student Dashboard (`/student/dashboard`):** The primary view for students to track their overall placement readiness.
    *   **KPIs:** Includes Readiness Gauge, Aptitude Score, DSA/Coding Score, and Mock Interview performance metrics.
    *   **Skill Radar:** Visualizes their skill coverage against benchmark data.
    *   **Gap Report:** AI-driven analysis of weaknesses with severity levels (Critical/Moderate/Minor).
    *   **Action Plan & Trends:** Weekly tracking and prioritized tasks.

*   **Student Profile (`/student/profile`):** Personal dashboard displaying placement probability trends, detailed score cards, and AI-generated text insights on recent progress.

*   **Announcements (`/student/announcements`):** Filterable notifications for Company Visits, AI Alerts, and TPO Notices, featuring color-coded priorities and read/unread toggling.

### 👨‍🏫 TPO (Training & Placement Officer) Features
*   **TPO Dashboard (`/tpo/dashboard`):** A centralized hub for monitoring batch performance.
    *   **Batch KPIs:** Total students, placement-ready count, at-risk count, and the batch's average score.
    *   **Student Table:** Comprehensive list of students equipped with sorting, search, pagination, and CSV Export logic. Includes action buttons to review students.
    *   **Batch Skill Gaps:** Horizontal bar charts indicating widespread weak areas.
    *   **Recent Activity & Readiness:** Feeds displaying student actions and top placement-ready candidates.

### 🚧 Under Construction Modules
Features actively being developed (Tests, Mock Interviews, Resume Builder, Settings) safely route the user to a responsive **Coming Soon** page (`/student/tests`, etc.), preventing broken links without disrupting the application flow.

## Project Structure (`src/`)

*   **`components/`**: All reusable UI pieces.
    *   **`ui/`**: Atomic components from Shadcn UI.
    *   **`layout/`**: Application layout elements like `AppSidebar.tsx`, `Header.tsx`, `DashboardLayout.tsx`, and a responsive `MobileNav.tsx`.
    *   **`shared/`**: Common elements such as `ReadinessGauge.tsx`, `SkillRadar.tsx`, `StudentTable.tsx`, and `AnnouncementCard.tsx`.
*   **`pages/`**: Holds the top-level route views (`StudentDashboard`, `TPODashboard`, `ComingSoonPage`, etc.).
*   **`hooks/`**: Custom React hooks for shared logic.
*   **`lib/`**: Helpers and configurations (e.g., `cn` utility for Tailwind).
*   **`data/`**: Mock data serving the presentation layer (`dummyData.ts`).

## Development Scripts

To get started with development:

```bash
# Install dependencies (using bun or npm)
bun install

# Start the dev server
bun run dev

# Build for production
bun run build
```
