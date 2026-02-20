# MERN User Management System — Technical Documentation

---

## 1. System Overview

A full-stack **CRUD** application for managing users, built with the **MERN** stack:

| Layer     | Technology                                   |
|-----------|----------------------------------------------|
| Database  | MongoDB (Mongoose ODM)                       |
| Backend   | Node.js, Express, express-validator          |
| Frontend  | React (Vite), Axios                          |

**Core capabilities:** Create, Read, Update, and Delete users with validated fields (`fullname`, `lastname`, `age`, `email`, `phone`).

---

## 2. Architecture Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                       CLIENT (React)                         │
│  ┌────────────┐   ┌────────────┐   ┌──────────────────────┐  │
│  │  UserForm  │   │  UserList  │   │  App (State Manager) │  │
│  └─────┬──────┘   └─────┬──────┘   └──────────┬───────────┘  │
│        │                │                     │              │
│        └────────────────┴─────────────────────┘              │
│                         │  Axios (HTTP)                      │
└─────────────────────────┼────────────────────────────────────┘
                          │  http://localhost:5173 → :5000
┌─────────────────────────┼───────────────────────────────────┐
│                    SERVER (Express)                         │
│                        │                                    │
│  ┌──────────┐   ┌──────┴───────┐   ┌──────────────────────┐ │
│  │  CORS    │─> │   Routes     │-> │   Controllers        │ │
│  │  JSON    │   │ (validator)  │   │ (business logic)     │ │
│  └──────────┘   └──────────────┘   └──────────┬───────────┘ │
│                                               │             │
│  ┌──────────────────────┐   ┌─────────────────┴────────────┐│
│  │  Error Middleware    │   │   Mongoose Model (User)      ││
│  └──────────────────────┘   └──────────────────┬───────────┘│
└────────────────────────────────────────────────┼────────────┘
                                                 │
                          ┌──────────────────────┴───────────┐
                          │       MongoDB (Atlas / Local)    │
                          │       Collection: users          │
                          └──────────────────────────────────┘
```

### Request flow

1. React component fires Axios request.
2. Express receives the request through CORS middleware → JSON parser.
3. Route-level `express-validator` chains validate the body.
4. Controller checks validation results, performs business logic, interacts with Mongoose model.
5. Response (or error) travels back through the centralized error middleware.

---

## 3. API Endpoint Table

| Method   | Endpoint        | Description            | Status Codes         |
|----------|-----------------|------------------------|----------------------|
| `POST`   | `/users`        | Create a new user      | `201`, `400`         |
| `GET`    | `/users`        | Retrieve all users     | `200`                |
| `GET`    | `/users/:id`    | Retrieve user by ID    | `200`, `404`, `500`  |
| `PUT`    | `/users/:id`    | Update a user          | `200`, `400`, `404`  |
| `DELETE` | `/users/:id`    | Delete a user          | `200`, `404`         |

---

## 4. Request / Response Examples

### POST `/users` — Create User

**Request:**
```json
{
  "fullname": "John",
  "lastname": "Doe",
  "age": 30,
  "email": "john.doe@example.com",
  "phone": "+1 234 567 8900"
}
```

**Response `201 Created`:**
```json
{
  "_id": "65a1b2c3d4e5f6a7b8c9d0e1",
  "fullname": "John",
  "lastname": "Doe",
  "age": 30,
  "email": "john.doe@example.com",
  "phone": "+1 234 567 8900",
  "createdAt": "2026-02-20T06:30:00.000Z",
  "updatedAt": "2026-02-20T06:30:00.000Z"
}
```

**Error `400 Bad Request` (duplicate email):**
```json
{
  "message": "User already exists",
  "stack": "Error: User already exists\n    at ..."
}
```

---

### GET `/users` — List All Users

**Response `200 OK`:**
```json
[
  {
    "_id": "65a1b2c3d4e5f6a7b8c9d0e1",
    "fullname": "John",
    "lastname": "Doe",
    "age": 30,
    "email": "john.doe@example.com",
    "phone": "+1 234 567 8900",
    "createdAt": "2026-02-20T06:30:00.000Z",
    "updatedAt": "2026-02-20T06:30:00.000Z"
  }
]
```

---

### GET `/users/:id` — Get User by ID

**Response `404 Not Found`:**
```json
{
  "message": "User not found"
}
```

---

### PUT `/users/:id` — Update User

**Request** (partial update supported):
```json
{
  "fullname": "Jane Updated",
  "age": 31
}
```

**Response `200 OK`:** Returns the full updated user object.

---

### DELETE `/users/:id` — Delete User

**Response `200 OK`:**
```json
{
  "id": "65a1b2c3d4e5f6a7b8c9d0e1"
}
```

---

## 5. Validation Rules

Validation is enforced on **two layers**: server-side via `express-validator` in routes, and client-side in the React `UserForm` component.

### Server-Side (express-validator)

| Field      | Create (POST)                              | Update (PUT)                                     |
|------------|--------------------------------------------|--------------------------------------------------|
| `fullname` | Required, trimmed, XSS-escaped             | Optional; if present, must not be empty           |
| `lastname` | Required, trimmed, XSS-escaped             | Optional; if present, must not be empty           |
| `age`      | Required, integer ≥ 0                      | Optional; if present, must be integer ≥ 0         |
| `email`    | Required, valid email, normalized          | Optional; if present, must be valid email         |
| `phone`    | Required, trimmed, XSS-escaped             | Optional; if present, must not be empty           |

### Additional Controller-Level Checks

- **Duplicate email on create**: `User.findOne({ email })` before insert.
- **Duplicate email on update**: Checked only when the email field is changed to a new value.
- Mongoose `runValidators: true` on `findByIdAndUpdate` for schema-level re-validation.

### Client-Side (React)

| Field    | Rule                                                   |
|----------|--------------------------------------------------------|
| fullname | Non-empty after trim                                   |
| lastname | Non-empty after trim                                   |
| age      | Required, numeric, ≥ 0                                 |
| email    | Required, regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`        |
| phone    | Non-empty after trim                                   |

---

## 6. Error Handling Strategy

```
Controller throws Error  ──▶  Centralized errorHandler middleware
        │                               │
  Sets res.statusCode             Reads statusCode (default 500)
  before throwing                 Returns JSON { message, stack? }
```

| Concern                     | Implementation                                              |
|-----------------------------|-------------------------------------------------------------|
| Async errors                | `express-async-handler` wraps controllers automatically     |
| Validation errors           | `validationResult(req)` checked at top of each controller   |
| Not-found errors            | `res.status(404)` + `throw new Error('User not found')`     |
| Centralized middleware      | `errorMiddleware.js` — single point for JSON error output   |
| Stack trace leak prevention | `stack` is `null` when `NODE_ENV === 'production'`          |
| Client-side error display   | Axios `catch` reads `err.response.data.message`             |

---

## 7. Security Considerations

| Area                     | Measure                                                                   |
|--------------------------|---------------------------------------------------------------------------|
| **CORS**                 | Origin restricted to `FRONTEND_URL` in production, `localhost:5173` in dev |
| **Input sanitization**   | `trim()` + `escape()` on string fields via `express-validator`            |
| **Email normalization**  | `normalizeEmail()` prevents case-based duplicates                         |
| **Unique constraint**    | Mongoose `unique: true` on email + controller-level duplicate check       |
| **Stack trace hiding**   | Disabled in production via `NODE_ENV` check                               |
| **Credential logging**   | `db.js` logs `error.message` only, never the full connection string       |
| **Version key excluded** | `select('-__v')` on queries prevents internal field exposure              |

### Remaining gaps (not addressed in this version)

- No authentication or authorization (all endpoints are public).
- No rate limiting — vulnerable to brute-force / DoS.
- No HTTPS enforcement — relies on reverse proxy.
- No helmet.js for security headers.
- MongoDB ObjectId cast errors return raw Mongoose error messages.

---

## 8. Deployment Steps

### Prerequisites

- **Node.js** v18+
- **MongoDB** Atlas cluster or local instance
- **npm** v9+

### Backend

```bash
cd backend
npm install

# Configure environment
# Edit .env: set MONGO_URI, PORT, NODE_ENV, FRONTEND_URL

# Development
npm run dev        # nodemon hot-reload

# Production
npm start          # node server.js
```

### Frontend

```bash
cd frontend
npm install

# Development
npm run dev        # Vite dev server at localhost:5173

# Production build
npm run build      # outputs to dist/
npm run preview    # preview build locally
```

### Environment Variables (`backend/.env`)

| Variable       | Required | Default                  | Description                  |
|----------------|----------|--------------------------|------------------------------|
| `PORT`         | No       | `5000`                   | Server port                  |
| `NODE_ENV`     | No       | `development`            | `development` / `production` |
| `MONGO_URI`    | **Yes**  | —                        | MongoDB connection string    |
| `FRONTEND_URL` | No       | `http://localhost:5173`  | Allowed CORS origin (prod)   |

### Production Checklist

1. Set `NODE_ENV=production` in `.env`.
2. Set `FRONTEND_URL` to your deployed frontend domain.
3. Build frontend: `npm run build` and serve `dist/` via nginx or static host.
4. Use a process manager (PM2) for the backend.
5. Enable HTTPS via reverse proxy (nginx / Cloudflare).

---

## 9. Known Limitations

| #  | Limitation                              | Impact                                                         |
|----|-----------------------------------------|----------------------------------------------------------------|
| 1  | No authentication / authorization       | Any client can perform any operation                           |
| 2  | No pagination                           | `GET /users` returns all documents — will degrade at scale     |
| 3  | No rate limiting                        | API is open to abuse and DoS attacks                           |
| 4  | ObjectId validation missing on `:id`    | Invalid IDs produce Mongoose `CastError` (500)                 |
| 5  | No unit / integration tests             | Correctness relies on manual / Postman testing                 |
| 6  | No file upload or profile image support | User records are text-only                                     |
| 7  | CORS allows single origin only          | Multi-domain frontends require array-based origin logic        |
| 8  | No logging framework                    | Uses `console.log/error` — no structured logs for production   |
| 9  | Phone field has no format validation    | Accepts any non-empty string                                   |
| 10 | No soft-delete                          | `DELETE` permanently removes records                           |

---

*Generated: 2026-02-20 — MERN User Management System v1.0*
