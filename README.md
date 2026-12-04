# Orders App

Each service is a standalone NestJS project with its own dependencies, config and databases.

| Service | Folder | Default port |
| --- | --- | --- |
| Orders | `orders/` | 3000 |
| Notification | `notification/` | 3001 |
| Analytics | `analytics/` | 3002 |

Each service also has its own `docker-compose.yml` for its databases. Run a service from its own folder:

```bash
cd orders
npm install
npm run docker:up
npm run start:dev
```

Orders and notification also need a `.env` file: copy `.env.example` to `.env` in each folder first.

The orders `docker-compose.yml` also runs Kafka on `localhost:9092` and Kafka UI on http://localhost:8080. Start it before notification, which reads order events from it.
