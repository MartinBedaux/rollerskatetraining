# Backend

The RollerSkateTraining backend is a REST API built with NestJS and TypeScript.

It handles application business logic, authentication, database access, lesson registrations, credits, payments, email delivery and administrative functionality.

## Technology Stack

- NestJS 11
- TypeScript
- MySQL
- TypeORM
- JWT authentication
- Argon2 and bcrypt
- Stripe
- Jest and Supertest
- Pino logging

## Architecture

The backend uses a modular NestJS architecture.

Main application modules include:

- `admin` — administrative functionality
- `contact` — contact form processing
- `credits` — member credits
- `lesson` — lesson management
- `lesson-attendees` — lesson registrations and attendance
- `location` — location-related functionality
- `mail` — email delivery
- `payments` — payment processing
- `registration-source` — registration source tracking
- `shop` — shop functionality
- `user` — user management

Supporting application code is organized into configuration, guards, middleware, decorators, common utilities and database migrations.

## Requirements

- Node.js
- npm
- MySQL

## Installation

Install dependencies:

```bash
npm install
```

Create a `.env` file in the backend directory using `.env.example` as a template.

Configure the required database, authentication, email and application settings.

## Environment Configuration

The following environment variables are defined in `.env.example`.

### Database

| Variable | Description |
|---|---|
| `DB_HOST` | MySQL server hostname |
| `DB_PORT` | MySQL server port (integer between 1 and 65535) |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password (may be empty) |
| `DB_DATABASE` | Database name |

The database must exist before running migrations. Database host, port, username and database name are required.

### Email

| Variable | Description |
|---|---|
| `MAIL_TRANSPORT` | Email transport configuration |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port |
| `SMTP_SECURE` | SMTP secure connection setting |
| `SMTP_USER` | SMTP username |
| `SMTP_PASSWORD` | SMTP password |
| `MAIL_FROM` | Sender email address |
| `CONTACT_EMAIL` | Destination email address for contact messages |
| `LETTERMINT_API_TOKEN` | API token for LetterMint email delivery |

### Application

| Variable | Description |
|---|---|
| `FRONTEND_URL` | Frontend URL |
| `JWT_SECRET` | Secret used for JWT signing |
| `APP_NAME` | Application name |
| `COOKIE_DOMAIN` | Cookie domain configuration |

### Refresh sessions

| Variable | Description |
|---|---|
| `REFRESH_TOKEN_ENCRYPTION_KEY` | Encryption key for refresh tokens |
| `REFRESH_SESSION_IDLE_TIMEOUT_DAYS` | Maximum idle session duration |
| `REFRESH_SESSION_ABSOLUTE_TIMEOUT_DAYS` | Maximum absolute session duration |

### Lessons

| Variable | Description |
|---|---|
| `LESSON_TIMEZONE` | Time zone used for lesson-related dates and times |

### Payments

| Variable | Description |
|---|---|
| `PAYMENT_PROVIDER` | Payment provider configuration |
| `STRIPE_SECRET_KEY` | Stripe secret API key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |

Refer to `.env.example` for the complete list of configuration variables.

Never commit real environment files or credentials.

## Database

The project uses MySQL with TypeORM.

Database schema synchronization is disabled. Schema changes are managed through explicit migrations.

Migrations are maintained in `src/migrations`.

### Generate a migration

```bash
npm run db:create -- src/migrations/YourMigrationName
```

This generates a migration based on detected database schema changes.

### Run migrations

```bash
npm run db:migrate
```

### Revert the latest migration

```bash
npm run db:revert
```

### Run production migrations

```bash
npm run db:migrate:prod
```

### Drop the database schema

```bash
npm run db:drop
```

**Warning:** This command drops the database schema. It is destructive and must not be used against a database containing data that needs to be preserved.

## Running the Application

Start in development mode:

```bash
npm run start:dev
```

Start in debug mode:

```bash
npm run start:debug
```

Build the application:

```bash
npm run build
```

Start the compiled application:

```bash
npm run start:prod
```

## Testing

Run the Jest test suite:

```bash
npm test -- --runInBand
```

Run tests in watch mode:

```bash
npm run test:watch
```

Generate test coverage:

```bash
npm run test:cov
```

Run end-to-end tests:

```bash
npm run test:e2e
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run start` | Start the application |
| `npm run start:dev` | Start in development mode with watch |
| `npm run start:debug` | Start in debug mode |
| `npm run start:prod` | Start the compiled application |
| `npm run build` | Compile the application |
| `npm run test` | Run Jest tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:cov` | Generate test coverage |
| `npm run test:e2e` | Run end-to-end tests |
| `npm run db:create` | Generate a migration |
| `npm run db:migrate` | Run database migrations |
| `npm run db:revert` | Revert the latest migration |
| `npm run db:migrate:prod` | Run production migrations |
| `npm run db:drop` | Drop the database schema (destructive) |