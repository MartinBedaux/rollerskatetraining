# Frontend

The RollerSkateTraining frontend is a web application built with Next.js, React and TypeScript.

It provides the public website, member portal and administrative interface, communicating with the NestJS backend through its API.

The current user interface is temporary and will be updated as part of the final design phase.

## Technology Stack

- Next.js 16
- React 19
- TypeScript 5
- Tailwind CSS 4
- next-intl for internationalization
- date-fns and date-fns-tz for date and time handling
- dnd-kit for drag-and-drop functionality
- Lucide React for icons

## Application Structure

The frontend uses the Next.js App Router.

Main application areas include:

- Public pages
- Authentication pages
- Member dashboard
- Lesson management and registration
- Member profile
- Shop
- Tutorials
- Administrative pages
- Contact page

Shared components and application utilities are organized under `src/components` and other supporting directories.

## Requirements

- Node.js
- npm
- A running RollerSkateTraining backend

## Installation

Install dependencies:

```bash
npm install
```

Create a `.env.local` file based on `.env.example`.

Configure the environment variables described below.

## Environment Configuration

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API URL |
| `PUBLIC_ORIGIN` | Public origin of the frontend |
| `NEXT_PUBLIC_LESSON_TIMEZONE` | Time zone used for lesson-related dates and times |

Refer to `.env.example` for the environment variable template.

Never commit real credentials or other secrets.

## Running the Application

Start the development server:

```bash
npm run dev
```

Open:

`http://localhost:3000`

## Production Build

Create a production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## Code Quality

Run ESLint:

```bash
npm run lint
```

The frontend currently uses ESLint and Next.js production builds for code quality and build-time validation. It does not yet have a separate automated test suite.