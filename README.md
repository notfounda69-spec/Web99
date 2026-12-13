# Ariyan XML Hub

Alight Motion XML store: registration, wallet (bKash/Nagad TrxID with admin approval), buy with wallet, downloads, refer and earn, VIP levels.

- Store: `/`  ·  Member dashboard: `/dashboard`  ·  Admin panel: `/admin`

## Environment variables
| Name | Purpose |
|---|---|
| `ADMIN_PASSWORD` | Admin panel password (required) |
| `ADMIN_USER` | Admin username, default `ariyan9x` |
| `ADMIN_EMAIL` | Owner wallet account email |
| `DATA_DIR` | Database and uploads folder, default `./data` (mount a volume here to keep data across deploys) |
| `PORT` | default 8080 |

Run: `npm start` (Node 22.13+).
