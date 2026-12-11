# MS Group UK — Enterprise 15-Server Architecture & Blueprint

## 1. Executive Summary
**MS Group UK** is a two-tier hospitality, multi-brand restaurant, global catering, and A-to-Z event management platform serving the West Midlands (Dudley & Birmingham) and wider UK.

- **Tier 1 (Presentation & 3D Storytelling):** React 18 (Vite), Tailwind CSS, React Three Fiber (`@react-three/fiber`, `@react-three/drei`), GSAP ScrollTrigger, Framer Motion, React Router v6, Axios, Socket.io Client.
- **Tier 2 (Stateless API & 15-Node Cluster):** Node.js, Express, Socket.io with Redis Pub/Sub Adapter, PostgreSQL (Primary + Read Replica), Redis Cluster, PM2 zero-downtime clustering, NGINX Load Balancers.

---

## 2. 15-Server Horizontal Scaling Topology

### Node Allocation Strategy
| Nodes | Role | Technology | Responsibility |
| :--- | :--- | :--- | :--- |
| **Nodes 1–2** | Reverse Proxy & Load Balancers | NGINX + Keepalived + TLS 1.3 | Active/Passive or Anycast SSL termination, static asset caching, L7 routing (`/api/*` vs `/socket.io/*`), health checks |
| **Nodes 3–8** | Stateless Core API Workers (6 Nodes) | Node.js 22 + Express + PM2 | REST endpoints (`/api/locations`, `/api/catering-quote`, `/api/bookings`, `/api/health`), validation, zero local state |
| **Nodes 9–11** | Real-time Notification Microservices (3 Nodes) | Node.js + Socket.io + Redis Adapter | Live kitchen/order updates, instant event inquiry notifications, synchronized across all nodes via Redis Pub/Sub |
| **Nodes 12–13** | Distributed Cache & Pub/Sub Cluster (2 Nodes) | Redis 7 Cluster / Sentinel | Shared sessions, distributed rate-limiting (`rate-limit-redis`), menu/venue cache, Socket.io Pub/Sub backbone |
| **Nodes 14–15** | Database Layer (2 Nodes) | PostgreSQL 16 (Primary + Streaming Replica) | Node 14 handles writes (`bookings`, `quotes`, `inquiries`); Node 15 handles read-heavy menu/availability queries |

---

## 3. System Architecture Diagram

### Mermaid Diagram
```mermaid
flowchart TB
    User["User Browser / Mobile\nReact 18 + R3F 3D + GSAP"]

    subgraph Edge["Tier 1 / Edge: Nodes 1–2 (NGINX Load Balancers)"]
        N1["Node 1: NGINX LB Primary\nSSL Termination + Static SPA"]
        N2["Node 2: NGINX LB Failover\nSSL Termination + Static SPA"]
    end

    subgraph API["Tier 2 Core API: Nodes 3–8 (Stateless Express Workers)"]
        N3["Node 3: API Worker"]
        N4["Node 4: API Worker"]
        N5["Node 5: API Worker"]
        N6["Node 6: API Worker"]
        N7["Node 7: API Worker"]
        N8["Node 8: API Worker"]
    end

    subgraph RT["Tier 2 Real-Time: Nodes 9–11 (Socket.io Microservices)"]
        N9["Node 9: WS Worker"]
        N10["Node 10: WS Worker"]
        N11["Node 11: WS Worker"]
    end

    subgraph Cache["Tier 2 Cache & Bus: Nodes 12–13 (Redis Cluster)"]
        N12["Node 12: Redis Primary\nCache + Rate Limits + Pub/Sub"]
        N13["Node 13: Redis Replica\nFailover + Read Cache"]
    end

    subgraph DB["Tier 2 Persistence: Nodes 14–15 (PostgreSQL)"]
        N14["Node 14: PG Primary\n(Read / Write Bookings & Quotes)"]
        N15["Node 15: PG Replica\n(Read-Only Menus & Venues)"]
    end

    User -->|HTTPS / WSS| N1
    User -.->|Failover| N2

    N1 -->|/api/* least_conn| N3 & N4 & N5 & N6 & N7 & N8
    N1 -->|/socket.io/* ip_hash| N9 & N10 & N11

    N3 & N4 & N5 & N6 & N7 & N8 -->|Session / Cache / RateLimit / Publish| N12
    N9 & N10 & N11 <-->|Socket.io Redis Adapter Pub/Sub| N12
    N12 <-->|Replication| N13

    N3 & N4 & N5 & N6 & N7 & N8 -->|Writes| N14
    N3 & N4 & N5 & N6 & N7 & N8 -->|Reads| N15
    N14 -->|Streaming WAL Replication| N15
```

### ASCII Architecture Overview
```text
                        [ React 18 + Three.js + GSAP Client ]
                                          |
                                  HTTPS / WSS (TLS 1.3)
                                          |
                   +----------------------+----------------------+
                   |      Nodes 1-2: NGINX Load Balancers        |
                   |   (SSL Termination, Compression, Routing)   |
                   +---------+-------------------------+---------+
                             |                         |
            /api/* (least_conn)               /socket.io/* (ip_hash)
                             |                         |
        +--------------------+----+               +----+--------------------+
        | Nodes 3-8: Core API     |               | Nodes 9-11: Real-Time   |
        | Express Stateless Pool  |               | Socket.io Workers       |
        +------------+------------+               +------------+------------+
                     |                                         |
                     +--------------------+--------------------+
                                          |
                                          v
                   +---------------------------------------------+
                   |   Nodes 12-13: Redis Cache & Pub/Sub        |
                   |   (Sessions, Rate-Limits, Menu Cache, Bus)  |
                   +----------------------+----------------------+
                                          |
                          +---------------+---------------+
                          |                               |
                          v                               v
            +---------------------------+   +---------------------------+
            | Node 14: PG Primary (R/W) |==>| Node 15: PG Replica (R/O) |
            | Bookings, Quotes, Events  |   | Venues, Menus, Analytics  |
            +---------------------------+   +---------------------------+
```

---

## 4. Complete Directory Structure

```text
MS Group UK/
├── ARCHITECTURE.md
├── README.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── public/
│   │   └── images/
│   │       └── ms-group-uk-logo.png
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/
│       │   └── client.js
│       ├── components/
│       │   ├── MSLogo.jsx
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── ErrorBoundary.jsx
│       │   └── three/
│       │       ├── Hero3DScene.jsx
│       │       └── Chapter3DShowcase.jsx
│       ├── data/
│       │   └── brandData.js
│       └── pages/
│           ├── StoryHome.jsx
│           ├── VenuesPage.jsx
│           ├── CateringPage.jsx
│           └── EventsPage.jsx
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── realtime.js
│   ├── config/
│   │   ├── env.js
│   │   └── redis.js
│   ├── db/
│   │   ├── pool.js
│   │   ├── schema.sql
│   │   └── seedData.js
│   ├── middleware/
│   │   ├── rateLimiter.js
│   │   └── errorHandler.js
│   └── routes/
│       ├── health.js
│       ├── locations.js
│       ├── catering.js
│       └── bookings.js
└── infra/
    ├── nginx/
    │   └── nginx.conf
    ├── pm2/
    │   └── ecosystem.config.js
    └── docker/
        ├── Dockerfile.api
        └── docker-compose.15nodes.yml
```
