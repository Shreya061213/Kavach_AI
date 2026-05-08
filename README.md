# ShieldSense
**Truecaller blocks numbers. ShieldSense blocks manipulation.**

Phase 1 establishes a production-style monorepo foundation for a realtime AI cybersecurity platform.
This phase includes architecture, scaffolding, mock services, websocket contracts, UI baseline, and Dockerized local development.

## Phase 1 Scope

Included:
- Project setup and clean monorepo organization
- Expo React Native frontend foundation
- FastAPI async backend with modular service layers
- Realtime websocket architecture and mock event streaming
- Redis-ready infrastructure and docker-compose setup
- Zustand store architecture for scalable state management
- Environment variable strategy for frontend and backend

Not included:
- Whisper or speech-to-text models
- Deepfake model integration
- Real telecom providers
- NLP model pipelines
- Production inference endpoints

## Monorepo Structure

```txt
ShieldSense/
├── frontend/                 # Expo app foundation (mobile-first)
│   ├── app/                  # Expo Router routes/layouts
│   ├── components/           # Reusable cinematic UI primitives
│   ├── modules/              # Feature modules (screen-level domain logic)
│   ├── services/             # API + websocket clients
│   ├── store/                # Zustand slices/stores
│   ├── hooks/                # Reusable app hooks
│   ├── constants/            # Environment constants/routes
│   ├── theme/                # Design tokens/theme helpers
│   ├── animations/           # Motion presets/lottie wrappers
│   ├── assets/               # Static assets and icon placeholders
│   └── utils/                # Shared utility helpers
│
├── backend/
│   ├── app/
│   │   ├── api/              # HTTP routing layer
│   │   ├── core/             # Settings/logging/bootstrap
│   │   ├── websocket/        # WS manager/routes/event contracts
│   │   ├── services/         # Service layer (redis, mock feeds)
│   │   ├── threat_engine/    # Extensible threat orchestration
│   │   ├── models/           # ORM/model placeholders
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   └── utils/            # Shared backend utilities
│   ├── tests/                # Backend tests
│   └── requirements/         # Dependency groups
│
├── ai/                       # Future AI integration boundaries
│   ├── speech/
│   ├── deepfake/
│   ├── embeddings/
│   ├── nlp/
│   └── pipelines/
│
├── docker/                   # Dockerfiles + compose stack
├── docs/                     # Architecture and engineering docs
└── README.md
```

## Quick Setup Commands

### 1) Frontend (Expo)
```bash
cd frontend
npm install
npx expo start
```

### 2) Backend (FastAPI)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements/base.txt
uvicorn app.main:app --reload --port 8000
```

### 3) Full Local Stack (Docker)
```bash
cd docker
docker compose up --build
```

## Frontend Foundation Decisions

- **Expo Router:** File-based routing for rapid feature growth.
- **NativeWind + theme tokens:** Keeps visual language consistent while enabling premium cyber-dark styling.
- **Zustand modular stores:** Slice-based stores keep auth/threat/ui/websocket concerns isolated.
- **Realtime-ready services:** `services/websocketClient.ts` implements event contracts and reconnect behavior.
- **Absolute imports:** Improves maintainability as modules expand.

## Backend Foundation Decisions

- **Layered FastAPI structure:** Routes, schemas, services, and threat engine are separated for testability.
- **Async-first architecture:** Endpoints and websocket handlers use `asyncio` patterns for streaming workloads.
- **Mock threat engine with interfaces:** Real model adapters can be attached without changing API contracts.
- **Redis-ready service:** Connection boundary exists now; can switch from mock pub/sub to real channels later.
- **Structured logging + health checks:** Better observability for local demo and deployment pipelines.

## Realtime Strategy (Phase 1 -> Future AI)

Current flow:
1. Frontend websocket client connects to `/ws/stream`.
2. Backend emits mock transcript and threat update events.
3. Frontend stores events in Zustand `websocket` and `alerts` stores.

Future AI integration:
1. Audio chunks stream from device to websocket gateway.
2. Gateway forwards chunks to speech/deepfake modules inside `ai/`.
3. Threat engine fuses signal outputs and broadcasts unified risk events.
4. Frontend renders live confidence scores and intervention prompts.

## Deployment Targets

- **Frontend:** Vercel/Expo EAS compatible setup
- **Backend:** Railway-ready containerized FastAPI
- **Data plane:** Supabase PostgreSQL + pgvector (wired via environment placeholders)

## Next Phases

- Plug real AI inference adapters into `backend/app/threat_engine` and `ai/*`
- Persist events/sessions with Supabase
- Add auth and incident history workflows
