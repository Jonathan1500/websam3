# WebDev3 — Full Stack Developer + AI Solutions Platform

A full-stack platform for a Full Stack Developer and AI Solutions business. Includes a marketing landing page, an AI-powered quote request system, a Telegram bot for lead capture, and an admin dashboard for managing the entire pipeline from lead to project completion.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| AI | LLM API (configurable) |
| Bot | Telegram Bot API (webhook) |
| Forms | react-hook-form + zod |
| Animation | framer-motion |
| Icons | lucide-react |
| PDF | jsPDF |
| Deployment | Vercel |

## Architecture

```
                          +-----------------+
                          |     Vercel      |
                          |   (Next.js 16)  |
                          +--------+--------+
                                   |
              +--------------------+--------------------+
              |                    |                     |
     +--------v--------+ +--------v--------+  +---------v--------+
     |   Landing Page   | |  Admin Dashboard |  |   Quote Wizard   |
     |  (SSR Sections)  | |  (Leads, Quotes, |  |  (9-Step Form)   |
     |                  | |   Projects, AI)  |  |                  |
     +------------------+ +--------+--------+  +---------+--------+
              |                    |                     |
              |           +-------v--------+            |
              |           |  Supabase SSR   |            |
              |           |  (Session mgmt) |            |
              |           +-------+--------+            |
              |                   |                     |
     +--------v-------------------v---------------------v--------+
     |                    Supabase Cloud                          |
     |  +----------+  +----------+  +----------+  +----------+   |
     |  | Postgres |  |   Auth   |  | Storage  |  |   RLS    |   |
     |  | (15 tbl) |  |          |  |          |  | (policies|   |
     |  +----------+  +----------+  +----------+  +----------+   |
     +-----------------------------------------------------------+
              |                    |                     |
     +--------v--------+ +-------v--------+  +---------v--------+
     |   /api/quote     | |   /api/ai/*    |  | /api/telegram/*  |
     |   (Zod + Rate    | |  (analyze,     |  | (webhook, setup) |
     |    limit)        | |   pricing,     |  |                  |
     |                  | |   chat)        |  |                  |
     +------------------+ +-------+--------+  +---------+--------+
                                   |                     |
                          +--------v--------+  +---------v--------+
                          |    AI Engine     |  |  Telegram Bot    |
                          |  (intent, reqs,  |  |  (state machine, |
                          |   analysis,      |  |   keyboards,     |
                          |   pricing)       |  |   file upload)   |
                          +-----------------+  +------------------+
```

## Getting Started

### Prerequisites

- Node.js 18+ (20 recommended)
- npm, yarn, or pnpm
- Supabase project (free tier works)
- Telegram Bot token (from @BotFather)
- AI API key (OpenAI, Anthropic, or compatible)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd webdev3

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run database migrations
# (see Supabase Setup below)

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`.

### Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
```

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the values:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server-side only) |
| `TELEGRAM_BOT_TOKEN` | Yes | Telegram bot token from @BotFather |
| `TELEGRAM_WEBHOOK_SECRET` | Yes | Secret token for webhook validation |
| `AI_API_KEY` | Yes | API key for the LLM provider |
| `AI_MODEL` | Yes | Model identifier (e.g. `gpt-4o`, `claude-sonnet-4-20250514`) |
| `NEXT_PUBLIC_APP_URL` | No | Application URL (default: `http://localhost:3000`) |
| `ADMIN_EMAIL` | No | Admin contact email |
| `BASE_HOURLY_RATE` | No | Base hourly rate in USD (default: `75`) |
| `NEXT_PUBLIC_SITE_NAME` | No | Site/brand name |
| `TELEGRAM_BOT_USERNAME` | No | Telegram bot username (without @) |

**Important:** Never commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, or `AI_API_KEY` to the client. All API routes using these keys are server-side only.

## Supabase Setup

### Database Schema

The project includes 3 migration files in `supabase/migrations/`:

| Migration | Description |
|-----------|-------------|
| `001_initial_schema.sql` | Creates 15 tables with ENUMs, foreign keys, and RLS policies |
| `002_create_indexes.sql` | Performance indexes on frequently queried columns |
| `003_create_functions.sql` | `updated_at` triggers and quote number generation |

### Tables

| Table | Purpose |
|-------|---------|
| `users` | Extends `auth.users` with role and profile |
| `clients` | Client contact information |
| `leads` | Lead records with service, status, source |
| `services` | Service catalog (WordPress, Laravel, Next.js, AI, etc.) |
| `quotes` | Quote headers with totals and status |
| `quote_items` | Line items within quotes |
| `projects` | Active projects linked to leads/quotes |
| `conversations` | Chat conversations (web + Telegram) |
| `messages` | Individual messages within conversations |
| `requirements` | Extracted project requirements |
| `attachments` | File uploads (images, documents) |
| `bot_sessions` | Telegram bot conversation state |
| `pricing_rules` | Technology/complexity pricing multipliers |
| `ai_analysis` | AI-generated project analysis results |
| `notifications` | System notifications |

### Applying Migrations

**Option A — Supabase Dashboard:**

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run each migration file in order (`001`, `002`, `003`)

**Option B — Supabase CLI:**

```bash
# Install Supabase CLI if not present
npm install -g supabase

# Link to your project
supabase link --project-ref <your-project-ref>

# Push migrations
supabase db push
```

### Seed Data

Run `supabase/seed.sql` to populate initial data:

- 10 service entries (WordPress, WooCommerce, Laravel, Next.js, AI, Automation, Full-Stack, API, Maintenance, Custom)
- 30 pricing rules (10 technologies x 3 complexity levels)

```sql
-- Run in Supabase SQL Editor
-- Contents of supabase/seed.sql
```

### Row Level Security (RLS)

All 15 tables have RLS enabled. Policies grant full access to the `service_role` key. The `anon` role can only read active services. All other tables are blocked for unauthenticated access.

API routes use `createServiceClient()` which authenticates with the service role key server-side, bypassing RLS.

## Development

### Project Structure

```
webdev3/
├── public/                          # Static assets (SVGs)
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql   # Tables, ENUMs, RLS
│   │   ├── 002_create_indexes.sql   # Performance indexes
│   │   └── 003_create_functions.sql # Triggers and functions
│   └── seed.sql                     # Initial service and pricing data
├── src/
│   ├── ai/
│   │   ├── engine.ts                # AI orchestration (intent, reqs, analysis)
│   │   ├── pricing-engine.ts        # Pricing calculation from rules
│   │   └── prompts/
│   │       ├── assistant.ts         # General assistant prompt
│   │       ├── intent.ts            # Intent detection prompt
│   │       ├── quote.ts             # Quote analysis prompt
│   │       └── requirements.ts      # Requirements extraction prompt
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/
│   │   │   │   ├── analyze/route.ts # AI project analysis endpoint
│   │   │   │   ├── chat/route.ts    # AI chat endpoint
│   │   │   │   └── pricing/route.ts # AI pricing estimation endpoint
│   │   │   ├── quote/route.ts       # Quote submission endpoint
│   │   │   └── telegram/
│   │   │       └── webhook/
│   │   │           ├── route.ts     # Telegram webhook handler
│   │   │           └── setup/route.ts # Webhook setup endpoint
│   │   ├── admin/
│   │   │   ├── layout.tsx           # Admin layout wrapper
│   │   │   ├── page.tsx             # Dashboard overview
│   │   │   ├── leads/               # Lead management
│   │   │   ├── quotes/              # Quote management
│   │   │   ├── projects/            # Project management
│   │   │   ├── conversations/       # Chat history
│   │   │   ├── services/            # Service catalog
│   │   │   ├── pricing/             # Pricing rules
│   │   │   └── settings/            # App settings
│   │   ├── cotizar/
│   │   │   ├── page.tsx             # Quote request wizard
│   │   │   └── exito/page.tsx       # Quote success page
│   │   ├── globals.css              # Global styles (Tailwind)
│   │   ├── layout.tsx               # Root layout
│   │   └── page.tsx                 # Landing page
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── data-table.tsx       # Reusable data table
│   │   │   └── stat-card.tsx        # Dashboard stat card
│   │   ├── layout/
│   │   │   ├── navbar.tsx           # Navigation bar
│   │   │   └── footer.tsx           # Site footer
│   │   ├── quotes/
│   │   │   └── quote-wizard.tsx     # 9-step quote form
│   │   ├── sections/
│   │   │   ├── hero.tsx             # Hero section
│   │   │   ├── what-i-do.tsx        # Services overview
│   │   │   ├── wordpress.tsx        # WordPress service
│   │   │   ├── laravel.tsx          # Laravel service
│   │   │   ├── nextjs.tsx           # Next.js service
│   │   │   ├── fullstack.tsx        # Full-stack service
│   │   │   ├── ai-section.tsx       # AI solutions
│   │   │   ├── automation.tsx       # Automation service
│   │   │   ├── process.tsx          # Development process
│   │   │   ├── portfolio.tsx        # Portfolio/projects
│   │   │   ├── why-me.tsx           # Why choose us
│   │   │   └── cta.tsx              # Call to action
│   │   └── ui/
│   │       ├── badge.tsx            # Badge component
│   │       ├── button.tsx           # Button component
│   │       ├── card.tsx             # Card component
│   │       ├── dropdown-menu.tsx    # Dropdown menu
│   │       ├── input.tsx            # Input component
│   │       └── textarea.tsx         # Textarea component
│   ├── hooks/
│   │   ├── use-quote-form.ts        # Quote form state management
│   │   └── use-supabase.ts          # Supabase client hook
│   ├── lib/
│   │   ├── config.ts                # Site configuration
│   │   ├── utils.ts                 # Utility functions (cn, etc.)
│   │   └── supabase/
│   │       ├── client.ts            # Browser Supabase client
│   │       ├── server.ts            # Server-side Supabase client
│   │       └── middleware.ts        # Session refresh middleware
│   ├── middleware.ts                 # Next.js middleware
│   ├── services/
│   │   ├── ai-service.ts            # LLM API wrapper
│   │   └── telegram-storage.ts      # Telegram file -> Supabase Storage
│   ├── telegram/
│   │   ├── bot.ts                   # Telegram Bot API client
│   │   ├── conversation.ts          # Conversation state machine
│   │   ├── handlers.ts              # Message/callback handlers
│   │   └── keyboards.ts            # Inline keyboard layouts
│   └── types/
│       └── index.ts                 # TypeScript type definitions
├── .env.example                     # Environment variable template
├── .gitignore
├── eslint.config.mjs                # ESLint configuration
├── next.config.ts                   # Next.js configuration
├── package.json
├── postcss.config.mjs               # PostCSS configuration
├── tsconfig.json                    # TypeScript configuration
└── README.md
```

### Landing Page Sections

The landing page (`src/app/page.tsx`) composes the following sections:

- **Hero** — Main headline, badge, CTA
- **What I Do** — Service categories overview
- **WordPress** — WordPress/WooCommerce capabilities
- **Laravel** — Laravel development services
- **Next.js** — Next.js/React development
- **Full-Stack** — End-to-end development
- **AI Section** — AI/ML solutions
- **Automation** — Workflow automation
- **Process** — Development workflow steps
- **Portfolio** — Project showcase
- **Why Me** — Differentiators
- **CTA** — Final call to action

### Admin Dashboard

The admin panel at `/admin` includes:

- **Overview** — Stats cards (leads, quotes, projects, revenue)
- **Leads** — List and detail views with actions
- **Quotes** — Quote management with status tracking
- **Projects** — Project lifecycle management
- **Conversations** — Chat history (web + Telegram)
- **Services** — Service catalog management
- **Pricing** — Pricing rules editor
- **Settings** — Application configuration

## Deployment

### Vercel

1. Push to GitHub/GitLab/Bitbucket

2. Import in Vercel:
   ```
   vercel import
   ```

3. Configure environment variables in Vercel dashboard

4. Deploy:
   ```bash
   vercel --prod
   ```

5. After deployment, set up the Telegram webhook (see Telegram Bot Setup)

### Build Verification

```bash
# Verify the build succeeds before deploying
npm run build
```

## Telegram Bot Setup

### 1. Create the Bot

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` and follow the prompts
3. Save the bot token

### 2. Configure Environment

Set these in `.env.local` and in your deployment platform:

```
TELEGRAM_BOT_TOKEN=<your-bot-token>
TELEGRAM_WEBHOOK_SECRET=<any-random-string>
NEXT_PUBLIC_APP_URL=<your-deployed-url>
```

### 3. Set the Webhook

After deployment, call the setup endpoint:

```bash
curl -X POST https://your-domain.com/api/telegram/webhook/setup
```

Or visit the URL in a browser — it will trigger the setup automatically.

This registers `https://your-domain.com/api/telegram/webhook` as the Telegram webhook with your secret token.

### 4. Verify

```bash
curl https://your-domain.com/api/telegram/webhook/setup
```

The response will show the current webhook info from Telegram's API.

### Bot Conversation Flow

```
/start
  |
  v
[Main Menu] --> Quote Request --> Collect Service --> Collect Description
  |                                                        |
  |                                                        v
  |                                              Collect Features
  |                                                        |
  |                                                        v
  |                                              Collect Budget
  |                                                        |
  |                                                        v
  |                                              Confirm Summary
  |                                                        |
  |                                                        v
  |                                              Analysis Complete
  |
  +--> View Services
  +--> AI Solutions
  +--> Support
  +--> Talk to Developer
```

The bot uses a state machine (`src/telegram/conversation.ts`) with states: `initial`, `collecting_info`, `collecting_features`, `collecting_budget`, `ready_for_analysis`, `analysis_complete`.

## AI Configuration

### AI Engine

The AI engine (`src/ai/engine.ts`) provides four capabilities:

| Function | Purpose |
|----------|---------|
| `analyzeIntent` | Classifies user messages into intent categories |
| `extractRequirements` | Extracts structured project requirements from conversation |
| `analyzeProject` | Analyzes requirements to produce complexity, tech stack, estimates |
| `generateResponse` | Generates contextual assistant responses |

### Prompts

Prompts are separated in `src/ai/prompts/`:

- `intent.ts` — Intent classification prompt
- `requirements.ts` — Requirements extraction prompt
- `quote.ts` — Quote analysis and project breakdown prompt
- `assistant.ts` — General conversation prompt

### Pricing Engine

The pricing engine (`src/ai/pricing-engine.ts`) calculates estimates:

1. Reads `pricing_rules` from the database
2. Matches the primary technology
3. Applies complexity multiplier
4. Calculates min/max price range

Default base rate: $75/hour (configurable via `BASE_HOURLY_RATE`).

### Fallbacks

Every AI function has a local fallback that works without API calls:

- Intent detection uses keyword matching
- Requirements extraction returns minimal defaults
- Project analysis uses feature count heuristics
- Assistant responses are templated

This ensures the system degrades gracefully if the AI API is unavailable.

## Security

### Measures

| Measure | Implementation |
|---------|---------------|
| **RLS** | All 15 Supabase tables have Row Level Security enabled |
| **Service role isolation** | API routes use `createServiceClient()` server-side only |
| **Webhook validation** | Telegram webhook validates `x-telegram-bot-api-secret-token` header |
| **Rate limiting** | Quote submission limited to 5 requests per IP per hour |
| **Input validation** | Zod schemas on all API endpoints |
| **File validation** | Type and size checks on Telegram file uploads (max 20MB) |
| **No client secrets** | `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `AI_API_KEY` never exposed to browser |
| **Middleware** | Supabase session refresh on all non-static routes |

### API Route Security

All API routes that handle sensitive data run server-side:

- `/api/quote` — Validates with Zod, rate-limited, uses service role
- `/api/ai/*` — AI calls made server-side only
- `/api/telegram/*` — Webhook secret validated before processing

### What is NOT exposed to the client

- `SUPABASE_SERVICE_ROLE_KEY`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `AI_API_KEY`

These are only used in server-side API routes and middleware.

## License

All rights reserved. This is a private project.
