# Orders App

Each service is a standalone project with its own dependencies, config and databases. Orders, notification and analytics are NestJS; UMS is Spring Boot (Java 21).

| Service | Folder | Default port |
| --- | --- | --- |
| Orders | `orders/` | 3000 |
| Notification | `notification/` | 3001 |
| Analytics | `analytics/` | 3002 |
| UMS (user management) | `ums/` | 3003 |

Each service also has its own `docker-compose.yml` for its databases. Run a service from its own folder:

```bash
cd orders
npm install
npm run docker:up
npm run start:dev
```

UMS runs with `./mvnw spring-boot:run` instead of npm; see `ums/README.md`.

Orders, notification and UMS also need a `.env` file: copy `.env.example` to `.env` in each folder first.

The orders `docker-compose.yml` also runs Kafka on `localhost:9092` and Kafka UI on http://localhost:8080. Start it before notification, which reads order events from it.
