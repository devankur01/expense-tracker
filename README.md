# Expense Tracker

**Track your spending. Understand your habits. Make smarter financial decisions.**

A modern and responsive expense tracking application built with **React, TypeScript, and Vite**. Designed to simplify personal expense management through organized transaction tracking, interactive analytics, and meaningful spending insights.

The application combines a clean user interface with practical frontend engineering to provide an intuitive experience for managing and analyzing everyday expenses.

---

## ✨ Features

### 📊 Analytics Dashboard

- Total expenses overview.
- Current month spending summary.
- Highest spending category.
- Total number of transactions.
- Financial summaries for understanding spending patterns.

### 💰 Expense Management

- Add expenses with name, amount, category, and date.
- Edit existing expense records.
- Form validation with inline error messages.
- Organized category-based expense tracking.
- Automatic calculation of expense summaries.

### 🔍 Search & Filtering

- Search transactions by expense name.
- Filter expenses by category.
- Combined search and category filtering.
- Clear filters functionality.
- Contextual empty states when no matching transactions are found.

### 📈 Interactive Data Visualization

- Category-wise spending visualization using pie charts.
- Monthly spending trends using line charts.
- Interactive charts powered by Recharts.
- Responsive chart layouts.
- Graceful handling of empty datasets.

### 💾 Data Persistence

- Automatic expense persistence using browser localStorage.
- Restore saved expenses after page refresh.
- Versioned storage keys.
- Graceful handling of corrupted or invalid stored data.

### 📁 CSV Import & Export

- Import expense records from CSV files.
- Export expense records into CSV format.
- Convenient financial data backup and portability.

### 🌙 Theme Customization

- Light and dark theme support.
- Persistent theme preferences.
- Consistent visual experience across themes.
- Smooth theme transitions.

### 🧪 Testing & Reliability

- Unit testing with Vitest.
- Component testing with React Testing Library.
- DOM testing using jsdom.
- Browser-level smoke testing with Playwright.
- Error boundary for graceful UI error handling.
- TypeScript-based type safety.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Component-based UI development |
| TypeScript | Static typing and maintainable code |
| Vite | Development and build tooling |
| Tailwind CSS | Responsive styling |
| Recharts | Interactive data visualization |
| React Hooks | State management and component logic |
| localStorage | Client-side data persistence |
| Vitest | Unit and component testing |
| React Testing Library | Component behavior testing |
| jsdom | DOM testing environment |
| Playwright | Browser-level testing |

---

## 📂 Project Structure

```text
expense-tracker/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── expenses/
│   │   ├── charts/
│   │   └── ui/
│   │
│   ├── hooks/
│   ├── utils/
│   ├── types/
│   ├── constants/
│   ├── lib/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── .gitignore
├── .oxlintrc.json
├── CLAUDE.md
├── index.html
├── package.json
├── package-lock.json
├── README.md
│
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
│
├── vite.config.ts
└── vitest.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/expense-tracker.git
```

### 2. Navigate to the Project

```bash
cd expense-tracker
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

Open the local development URL displayed in your terminal.

---

## 🧪 Testing

The project includes automated testing tools to verify application behavior and reliability.

### Run Unit and Component Tests

```bash
npx vitest run
```

### Run TypeScript Checks

```bash
npx tsc --noEmit
```

### Run Browser Tests

```bash
npx playwright test
```

---

## 💡 Engineering Highlights

- Developed a modular and reusable component-based architecture.
- Used shared TypeScript types and constants for consistent data handling.
- Implemented reusable form validation and expense management logic.
- Separated storage operations into reusable utility modules.
- Used lazy state initialization for restoring persisted data.
- Implemented search and filtering for efficient transaction discovery.
- Developed reusable financial summary and visualization components.
- Added graceful handling for invalid stored data and UI errors.
- Focused on responsive layouts and consistent user experience.
- Incorporated automated testing for application reliability.

---

## 🔮 Future Enhancements

- Backend integration with secure user authentication.
- Cloud-based expense synchronization.
- Budget planning and spending limits.
- Advanced financial reports and insights.
- AI-powered expense categorization.
- Multi-user financial dashboards.

---

## 👨‍💻 Author

**Ankur Kumar**

AI & Full Stack Developer

- GitHub: [GitHub Profile](https://github.com/devankur01)
- Email: kumarankur5956@gmail.com

---

<p align="center">
  <a href="https://expense-tracker-p8bs.vercel.app/">
    <strong>🚀 View Live Application</strong>
  </a>
</p>

---

<p align="center">
  Built with React, TypeScript and a focus on better financial tracking.
</p>
