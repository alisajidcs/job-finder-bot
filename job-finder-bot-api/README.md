# Job Finder Bot API

NestJS backend with:

- User authentication (JWT)
- User management APIs
- ATS CV analysis APIs (PDF for now)
- ATS history logging by user
- MongoDB Atlas support

## Architecture Overview

The codebase follows a layered modular architecture in NestJS.

## Modules

- `AuthModule`: register/login + JWT token issuance
- `UsersModule`: user profile management and admin user management
- `AtsModule`: CV upload, extraction, ATS score calculation, history APIs
- `Common`: shared guards, decorators, and enums

## Design Patterns Used

1. **Modular Monolith Pattern (Nest Modules)**
   - Features are grouped by bounded context (`auth`, `users`, `ats`).
   - Clear ownership and easier future extraction into microservices if needed.

2. **Layered Architecture**
   - `Controller` layer: request/response handling.
   - `Service` layer: business logic.
   - `Schema/Model` layer: persistence models with Mongoose.

3. **Strategy-Oriented Parsing Design (Extensible Parsers)**
   - Current parser is PDF-focused.
   - ATS flow is implemented in a way that parser services can be swapped/extended for DOCX and other formats later.

4. **Guard + Decorator Authorization Pattern**
   - JWT auth is global (`JwtAuthGuard`).
   - Role checks use `RolesGuard` with `@Roles(...)` decorator.
   - Public routes use `@Public()` decorator.

5. **DTO Validation Pattern**
   - Input contracts are explicit DTOs using `class-validator`.
   - Global validation pipe enforces strict request validation.

## MongoDB Atlas Setup

Create a `.env` file at project root with:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/job-finder-bot?retryWrites=true&w=majority
JWT_SECRET=replace_with_strong_secret
JWT_EXPIRES_IN=1d
```

Notes:

- Use database-level network/IP restrictions in Atlas.
- Use least-privilege Atlas database user credentials.
- Rotate secrets in production.

## Installation and Running

```bash
npm install
npm run start:dev
```

Build:

```bash
npm run build
```

## Authentication APIs

Base route: `/auth`

1. `POST /auth/register`
   - Public
   - Body:
   ```json
   {
     "fullName": "John Doe",
     "email": "john@example.com",
     "password": "strongPassword123"
   }
   ```
   - Response: access token + user payload

2. `POST /auth/login`
   - Public
   - Body:
   ```json
   {
     "email": "john@example.com",
     "password": "strongPassword123"
   }
   ```
   - Response: access token + user payload

## User Management APIs

Base route: `/users`

Bearer token required unless explicitly noted.

1. `GET /users/me`
   - Get logged-in user profile.

2. `PATCH /users/me`
   - Update logged-in user profile fields.

3. `GET /users`
   - Admin only.
   - Query: `page`, `limit`

4. `GET /users/:id`
   - Admin only.

5. `PATCH /users/:id`
   - Admin only.

6. `DELETE /users/:id`
   - Admin only.

## ATS CV APIs

Base route: `/ats`

Bearer token required.

1. `POST /ats/analyze`
   - Multipart form-data:
     - `file`: PDF file only (max 8MB)
     - `jobDescription`: optional text
   - Stores each request in DB with user linkage.
   - Response includes:
     - ATS score and breakdown
     - recommendations
     - extracted structured CV object

2. `GET /ats/history`
   - Query: `page`, `limit`
   - Returns user-specific ATS analysis history.

3. `GET /ats/history/:requestId`
   - Returns one ATS analysis record for the current user.

## Extracted CV Structure

Each ATS analysis returns CV details in this shape:

```json
{
  "name": "string",
  "title": "string",
  "bio": "string",
  "location": "string",
  "email": "string",
  "phone": "string",
  "address": "string",
  "experiences": [
    {
      "companyName": "string",
      "startDate": "string",
      "endDate": "string",
      "descriptions": ["string"],
      "location": "string"
    }
  ],
  "projects": [
    {
      "name": "string",
      "descriptions": ["string"],
      "startDate": "string",
      "endDate": "string",
      "location": "string"
    }
  ],
  "language": ["string"],
  "education": [
    {
      "name": "string",
      "university": "string",
      "startDate": "string",
      "endDate": "string",
      "descriptions": ["string"]
    }
  ]
}
```

## Security and Best Practices Applied

- Password hashing with bcrypt
- JWT-based authentication with global guard
- Role-based authorization for admin operations
- Strict DTO validation and payload whitelisting
- User-scoped ATS history access
- File type and file size restriction for uploads

## Future Enhancements

1. Add DOCX parser and parser router by MIME type.
2. Improve ATS scoring with weighted semantic matching.
3. Add refresh token flow.
4. Add Swagger/OpenAPI docs.
5. Add unit and e2e tests for auth/users/ats modules.
