# Bienestar Online

**Full-stack wellness management, subscription and e-commerce platform built with Angular, NestJS, TypeScript and PostgreSQL.**

Bienestar Online is an academic software project that brings together wellness services, personalized nutrition and fitness plans, appointment scheduling, user progress tracking and an online store. It provides separate workflows for customers, wellness professionals and administrators.

The project demonstrates the design and implementation of a modular REST API, a role-based web application, relational data modeling and business workflows that connect orders, payments, deliveries and subscriptions.

> **Project status:** Academic portfolio project, currently running in a local development environment. It is not publicly deployed or operated as a commercial service. Payments are simulated, and only fictional data should be used for demonstrations. The user interface is currently in Spanish.

## Table of Contents

- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Business Workflows](#business-workflows)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Repository Structure](#repository-structure)
- [Local Installation](#local-installation)
- [API Documentation](#api-documentation)
- [Security and Validation](#security-and-validation)
- [Testing and Project Status](#testing-and-project-status)
- [Future Improvements](#future-improvements)
- [Author](#author)

## Key Features

| Domain | Functionality |
| --- | --- |
| Authentication | Account registration, login, JWT authentication and password recovery through email |
| User management | Profiles, account status and role management |
| Wellness professionals | Professional registration, administrative approval and assigned user management |
| Consultations | Appointment scheduling, consultation management and access to scheduled sessions |
| Nutrition and fitness | Personalized nutrition and workout plans |
| Progress tracking | User progress records and statistics |
| E-commerce | Product catalog, categories, shopping cart and order management |
| Payments | Simulated payment registration, administrative confirmation and status management |
| Deliveries | Delivery creation and tracking associated with orders |
| Subscriptions | Commercial plans, subscription activation and status management |

## User Roles

| Role | Main Responsibilities |
| --- | --- |
| User | Manage a profile, browse products, place orders, subscribe to plans, schedule consultations and review assigned wellness plans. |
| Professional | Manage assigned users, create nutrition or workout plans, review progress and manage consultations. |
| Administrator | Manage accounts, roles, products, orders, payments, deliveries, plans, subscriptions and professional approvals. |

## Business Workflows

### E-commerce

1. A user selects products and adds them to a shopping cart.
2. The application creates an order from the cart.
3. The user registers a simulated payment. The backend obtains the amount from the stored order.
4. An administrator confirms the payment.
5. The order moves forward in its fulfillment workflow and a delivery is created when required.

### Subscription management

1. A user selects an available commercial plan.
2. The backend retrieves the plan price and verifies its availability before registering the payment.
3. After administrative confirmation, the system replaces the user's active subscription and creates a monthly subscription for the selected plan.

### Wellness services

1. A user schedules a consultation with a professional.
2. The professional can manage assigned users and create personalized nutrition or training plans.
3. The user can review assigned plans and track progress over time.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Angular 14, TypeScript, RxJS, Angular Material, Bootstrap, SCSS |
| Dashboard UI | Argon Dashboard Angular, Chart.js, SweetAlert2 |
| Backend | Node.js, NestJS 11, TypeScript, REST API |
| Database | PostgreSQL, TypeORM |
| Authentication and validation | JWT, bcrypt, Passport, class-validator, class-transformer |
| Email | NestJS Mailer, Nodemailer, Gmail SMTP |
| API documentation | Swagger / OpenAPI |
| Scheduled tasks | NestJS Schedule |
| Testing tools | Jest, Supertest, Jasmine, Karma |
| Version control | Git, GitHub |

## Architecture

The application uses a modular architecture. Controllers expose HTTP endpoints, services implement business rules, repositories handle data access, and TypeORM entities represent the relational database. DTOs, guards, interceptors and exception filters support validation, access control and consistent API responses.

```mermaid
flowchart LR
    U[Users / Professionals / Admins] --> A[Angular application]
    A -->|HTTP / JSON / JWT| C[NestJS controllers and guards]
    C --> S[Domain services]
    S --> R[Repositories / TypeORM]
    R --> P[(PostgreSQL)]
    S --> M[SMTP email service]
```

## Repository Structure

The frontend and backend are maintained in one repository with independent dependency installations and build configurations.

```text
bienestar-online-api/
├── front/                 # Angular frontend
│   ├── src/
│   ├── angular.json
│   └── package.json
├── src/                   # NestJS backend
│   ├── auth/
│   ├── credentials/
│   ├── users/
│   ├── products/
│   ├── payments/
│   ├── plans/
│   ├── subscriptions/
│   ├── entities/
│   ├── config/
│   ├── app.module.ts
│   └── main.ts
├── docs/                  # Project documentation and data model
├── test/                  # Backend test files
├── upload/                # Local uploaded assets
├── .env.example           # Environment variable template
├── package.json           # Backend dependencies and scripts
├── tsconfig.build.json     # Backend-only compilation
└── README.md
```

## Local Installation

### Prerequisites

- Git and npm.
- Node.js compatible with each application's framework version. NestJS 11 requires Node.js 20 or newer; Angular 14 is a legacy framework release with different runtime support requirements. Use separate Node.js versions if necessary and consult the official [Angular compatibility table](https://angular.dev/reference/versions) and [NestJS documentation](https://docs.nestjs.com/).
- A running PostgreSQL instance and a dedicated development database.
- SMTP credentials for a dedicated test email account to exercise password recovery.

The legacy frontend dependencies need modernization before a production deployment. The local installation below documents the workaround used during development.

### 1. Clone the repository

```bash
git clone https://github.com/Elena-0718/bienestar-online-api.git
cd bienestar-online-api
```

### 2. Install backend dependencies

```bash
npm ci
```

### 3. Configure the backend environment

Create a private `.env.development` file in the repository root using `.env.example` as a reference. Configure the following variables with your own development values:

```dotenv
NODE_ENV=development
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=
DB_PASSWORD=
DB_NAME=
JWT_SECRET=
SMTP_USER=
SMTP_PASSWORD=
```

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Enables the development configuration. |
| `DB_HOST`, `DB_PORT` | PostgreSQL server address and port. |
| `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Database connection credentials and database name. |
| `JWT_SECRET` | Private, randomly generated token signing secret. |
| `SMTP_USER`, `SMTP_PASSWORD` | Email account and application-specific SMTP credential. |

Generate a unique JWT secret locally, for example:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

For Gmail SMTP, use an application password from a test account with two-step verification enabled. Never commit real credentials or share them in screenshots. Use a disposable local database, because automatic schema synchronization is enabled in development.

### 4. Start the backend

```bash
npm run start:dev
```

### 5. Install and start the frontend

Open a second terminal from the repository root:

```bash
cd front
npm ci --legacy-peer-deps
npm start
```

The `--legacy-peer-deps` flag is a temporary workaround for the existing Angular and ng-bootstrap peer dependency mismatch, not a permanent compatibility fix.

The local frontend API URL is configured in `front/src/environments/environment.ts`.

### 6. Access the application

| Resource | Local URL |
| --- | --- |
| Angular application | [http://localhost:4200](http://localhost:4200) |
| REST API base URL | `http://localhost:3002/api` |
| Swagger UI | [http://localhost:3002/api/docs](http://localhost:3002/api/docs) |

## API Documentation

Swagger provides an interactive reference for request DTOs, response structures and protected endpoints. Start the backend and open the local Swagger UI. Authenticate with a valid JWT when testing protected routes.

Selected payment endpoints illustrate the role-based API design:

| Method | Endpoint | Intended Access |
| --- | --- | --- |
| POST | `/api/payments/checkout` | Authenticated user |
| GET | `/api/payments/{uuid}` | Payment owner or administrator |
| GET | `/api/payments/all` | Administrator |
| PUT | `/api/payments/confirm/{uuid}` | Administrator |

## Security and Validation

The project includes JWT-based authentication, password hashing with bcrypt, role-based guards and DTO validation. Recent hardening work includes:

- Moving SMTP credentials out of source code and into private environment variables.
- Restricting individual payment lookups to the payment owner or an administrator.
- Calculating order and subscription payment amounts from database records instead of trusting client-submitted prices.
- Validating plan availability and required shipping information.
- Restricting automatic TypeORM schema synchronization to development and disabling SQL query logging.
- Removing a redundant source archive and normalizing DTO directory names for case-sensitive filesystems.

These improvements reduce specific risks but do not constitute a complete security audit. A broader secrets review, automated authorization tests, dependency updates and privacy controls are needed before any public deployment. Do not use real patient, customer or payment data in this academic application.

## Testing and Project Status

The following checks were performed manually in the local integrated repository:

| Check | Result |
| --- | --- |
| NestJS backend build | Passed |
| Angular frontend build | Passed, with warnings |
| Administrator login | Verified locally |
| Email-based password recovery | Verified locally |
| Simulated payment workflow | Verified locally |
| Automated security and concurrency tests | Pending |
| Public deployment | Not configured |

To reproduce the builds, run the following commands in their respective directories:

```bash
# Backend (repository root)
npm run build

# Frontend (front/)
npm run build
```

Jest and Angular testing scripts are available in the respective `package.json` files. Automated test coverage and full test-suite results have not been established.

## Future Improvements

- Upgrade Angular and resolve legacy dependency conflicts.
- Add automated unit, integration and end-to-end tests for critical workflows.
- Strengthen payment state transitions, database transactions and concurrency handling.
- Introduce TypeORM migrations and a production-ready database configuration.
- Complete a security and privacy review, including authorization and credential history.
- Improve production environment configuration, CI/CD, monitoring and deployment readiness.
- Add an English interface and portfolio screenshots or a demonstration video.

## Author

**Norida Elena Rueda Peña** — Software Development Technologist

Academic portfolio project focused on full-stack development, REST API design, relational databases and business process implementation.

[GitHub profile](https://github.com/Elena-0718) · [Project repository](https://github.com/Elena-0718/bienestar-online-api)
