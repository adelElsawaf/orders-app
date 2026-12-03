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

Orders also needs a `.env` file: copy `orders/.env.example` to `orders/.env` first.
