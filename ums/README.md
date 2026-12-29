# UMS

User management service. Spring Boot service for registration, login/logout, JWT access/refresh tokens and Google OAuth.

Tokens are issued as httpOnly `accessToken` / `refreshToken` cookies. Protected endpoints expect a valid `accessToken` cookie.

## Requirements

- Java 21 (Maven comes from the included `mvnw` wrapper)
- Docker

## Run

```bash
cp .env.example .env
docker compose up -d
./mvnw spring-boot:run
```

Fill `JWT_SECRET` in `.env` with a base64 key of at least 256 bits, e.g. `openssl rand -base64 32`. Google login also needs `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

The service runs on http://localhost:3003. Swagger UI is at http://localhost:3003/swagger-ui.html.

## Endpoints

| Method | Path | Auth |
| --- | --- | --- |
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| POST | `/api/auth/google` | public |
| POST | `/api/auth/logout` | cookie |
| GET | `/api/users/me` | cookie |
| GET | `/actuator/health`, `/actuator/prometheus` | public |

## Test

```bash
./mvnw verify
```

Repository tests use Testcontainers, so Docker must be running. JaCoCo enforces 100% line and branch coverage.
