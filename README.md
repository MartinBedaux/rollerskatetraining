# RollerSkateTraining

A full-stack web application for managing roller skating lessons, registrations, member accounts and payments.

RollerSkateTraining is being developed as a complete platform combining a public-facing website, a member portal and an administrative environment.

The application is currently in its **pre-launch phase**. Its core functionality and technical foundations are being developed and refined. The final visual design and user interface are still to be determined.

## Project Status

**Development / Pre-launch**

The application is not yet in production use.

The current interface is temporary and will be updated as part of the final design phase. Screenshots in this repository show the current development interface and may differ from the final product.

## Screenshots

*The following screenshots show the current development interface. The final visual design is still in progress.*

### Member dashboard

![Member dashboard](docs/screenshots/dashboard.png)

### Lesson overview

![Lesson overview](docs/screenshots/lessons.png)

### Administration Edit Lesson

![Administration Edit Lesson](docs/screenshots/administration-edit-lesson.png)

## Features

### Public website
- Public landing page and information pages
- Contact form
- English and Dutch language support

### Member portal
- User authentication and account management
- Personal dashboard
- Lesson schedule and lesson registration
- Member profile management
- Shop functionality for lesson-related products and credits
- Tutorials

### Administration
- Dedicated administrative environment
- User management
- Lesson management
- Registration management

### Backend capabilities
- Modular NestJS architecture
- REST API
- MySQL database with TypeORM
- Database migrations
- Authentication and session management
- Role-based access control
- Request validation and rate limiting
- Email delivery
- Payment integration with Stripe
- Structured application logging

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Internationalization | next-intl |
| Backend | NestJS 11, TypeScript |
| Database | MySQL |
| ORM | TypeORM |
| Authentication | JWT, Argon2, bcrypt |
| Payments | Stripe |
| Testing | Jest, Supertest |
| Logging | Pino |

## Project Structure

```text
rollerskatetraining/
├── backend/
│   ├── src/
│   │   ├── common/
│   │   ├── config/
│   │   ├── guards/
│   │   ├── migrations/
│   │   └── modules/
│   ├── test/
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── i18n/
│   │   └── ...
│   ├── .env.example
│   └── README.md
│
├── docs/
│   └── screenshots/
│
└── README.md
```

## Architecture

The application consists of two independently runnable applications and a shared database:

- **Frontend:** Next.js application responsible for the user interface, routing, internationalization and communication with the API.
- **Backend:** NestJS application responsible for business logic, authentication, data access, registrations, payments and other application services.
- **Database:** MySQL, accessed through TypeORM.

The backend follows a modular architecture, with separate modules for areas such as users, lessons, lesson attendees, credits, payments, shop, mail and administration.

Database schema changes are managed through TypeORM migrations rather than automatic schema synchronization.

## Getting Started

### Prerequisites

- Node.js
- npm
- MySQL
- A MySQL database created for the application

### 1. Clone the repository

```bash
git clone https://github.com/MartinBedaux/rollerskatetraining.git
cd rollerskatetraining
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example`.

Configure the database connection and the other required application settings.

Make sure the MySQL database exists before running the migrations.

Run the database migrations:

```bash
npm run db:migrate
```

Start the backend in development mode:

```bash
npm run start:dev
```

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Create a `.env.local` file based on `.env.example`.

Configure the backend API URL and the public frontend origin.

Start the frontend:

```bash
npm run dev
```

The frontend development server is available at:

`http://localhost:3000`

For additional configuration details, see the README files in the `backend` and `frontend` directories.

## Development and Quality Checks

### Backend

Run the automated test suite:

```bash
cd backend
npm test -- --runInBand
```

Run end-to-end tests:

```bash
npm run test:e2e
```

Build the backend:

```bash
npm run build
```

### Frontend

Run ESLint:

```bash
cd frontend
npm run lint
```

Create a production build:

```bash
npm run build
```

The backend includes an automated Jest test suite. The frontend currently uses ESLint and production builds for code quality and build-time validation.

## Environment Variables

Environment variable templates are provided separately for the backend and frontend:

- `backend/.env.example`
- `frontend/.env.example`

Create local environment files based on these templates.

Never commit real credentials, API keys, passwords or other secrets.

## Project Focus

This project demonstrates practical full-stack development, including:

- Separation of frontend and backend responsibilities
- Modular backend architecture
- Authentication and session security
- Database design and migrations
- Business logic for lesson registrations and credits
- Payment processing
- Internationalization
- Automated backend testing
- Frontend quality checks and production builds