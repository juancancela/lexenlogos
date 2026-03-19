# Lexenlogos — AI-Powered Writing Companion

> A minimalist, intelligent writing platform that learns from you over time, enabling a bidirectional creative process between human and AI.

---

## 1. Vision & Philosophy

**Lexenlogos** is not a chatbot bolted onto a text editor. It is a **persistent writing companion** that deeply understands a writer's style, intent, and evolution. It sits quietly when the writer is in flow, and offers precise, contextual assistance when needed — through text or voice.

### Core Principles

- **Minimalism over feature bloat** — every UI element earns its place.
- **Bidirectional creation** — the AI is a co-writer, not a tool. The human retains full editorial control.
- **Progressive intelligence** — the system gets meaningfully better with every writing session.
- **Multi-modal input** — seamless switching between keyboard and voice.
- **Writer-first economics** — affordable, transparent token-based pricing.

---

## 2. Target Users

| Persona | Primary Need |
|---|---|
| **Essayists & columnists** | Structure, argumentation, style refinement |
| **Fiction writers** | Voice consistency, plot continuity, creative brainstorming |
| **Academic researchers** | Citation awareness, formal register, thesis development |
| **Students** | Learning to write better, overcoming blank-page anxiety |
| **Professionals** | Reports, proposals, emails — clear and polished |
| **Journalists** | Fast drafting, fact-checking prompts, tone calibration |
| **Content creators** | Blog posts, newsletters, social media long-form |

---

## 3. Application Architecture

The system is composed of **three applications** sharing a single TypeScript/Node.js stack.

```
┌─────────────────────────────────────────────────────────────────┐
│                        lexenlogos/                                 │
│                                                                 │
│  ┌──────────────┐   ┌──────────────┐   ┌────────────────────┐  │
│  │  web/         │   │  api/         │   │  admin/             │  │
│  │  React + Vite │   │  Node/Express │   │  React + Vite      │  │
│  │  Tiptap       │◄─►│  TypeScript   │◄─►│  Admin Dashboard   │  │
│  │  Main App     │   │  REST + WS    │   │  Internal Tools    │  │
│  └──────────────┘   └──────┬───────┘   └────────────────────┘  │
│                             │                                    │
│                    ┌────────┴────────┐                           │
│                    │  PostgreSQL     │                           │
│                    │  + Redis Cache  │                           │
│                    └─────────────────┘                           │
└─────────────────────────────────────────────────────────────────┘
```

### 3.1 `web/` — Main Writer Application

- **Framework**: React 18+ with Vite
- **Editor**: Tiptap (ProseMirror-based) with custom extensions
- **State Management**: Zustand (lightweight, fits minimalist philosophy)
- **Styling**: Tailwind CSS + CSS custom properties for theming
- **Routing**: React Router v6+
- **Real-time**: Socket.IO client (for AI streaming responses)
- **Voice**: Web Speech API + OpenAI Whisper fallback
- **Auth**: OAuth 2.0 via backend (Google, GitHub, email/password)

### 3.2 `api/` — Central Backend API

- **Runtime**: Node.js 20+ LTS
- **Framework**: Express.js with TypeScript (strict mode)
- **ORM**: Prisma (type-safe, excellent migration system)
- **Database**: PostgreSQL 16+
- **Cache**: Redis (sessions, rate limiting, AI response cache)
- **Auth**: Passport.js (Google OAuth, GitHub OAuth, local)
- **Real-time**: Socket.IO server (AI suggestion streaming)
- **AI Integration**: OpenAI API (GPT-4o / GPT-4o-mini), with provider abstraction for future flexibility
- **Speech-to-Text**: OpenAI Whisper API
- **Documentation**: Swagger/OpenAPI 3.0 via `swagger-jsdoc` + `swagger-ui-express`
- **Validation**: Zod (shared schemas with frontend)
- **Job Queue**: BullMQ + Redis (background AI processing, profile analysis)
- **Logging**: Pino (structured JSON logs)
- **Testing**: Vitest + Supertest

### 3.3 `admin/` — Administration Dashboard

- **Framework**: React 18+ with Vite
- **UI Library**: Tailwind CSS + Headless UI components
- **Features**: User management, analytics, system health, content moderation
- **Auth**: Role-based access (super_admin, admin, support)

---

## 4. Data Model (PostgreSQL)

### 4.1 Core Entities

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────────┐
│    users      │────<│    documents      │────<│  doc_versions    │
├──────────────┤     ├──────────────────┤     ├──────────────────┤
│ id (uuid)    │     │ id (uuid)        │     │ id (uuid)        │
│ email        │     │ user_id (fk)     │     │ document_id (fk) │
│ display_name │     │ title            │     │ content (text)   │
│ avatar_url   │     │ doc_type (enum)  │     │ diff (jsonb)     │
│ provider     │     │ status           │     │ version_number   │
│ provider_id  │     │ word_count       │     │ word_count       │
│ role         │     │ current_version  │     │ ai_metadata      │
│ token_balance│     │ created_at       │     │ commit_message   │
│ is_active    │     │ updated_at       │     │ is_synced        │
│ is_banned    │     │ synced_at        │     │ created_at       │
│ created_at   │     └──────────────────┘     └──────────────────┘
│ updated_at   │
└──────────────┘
        │
        │      ┌──────────────────┐     ┌──────────────────────┐
        ├─────<│  writer_profiles  │     │  ai_interactions     │
        │      ├──────────────────┤     ├──────────────────────┤
        │      │ id (uuid)        │     │ id (uuid)            │
        │      │ user_id (fk)     │     │ user_id (fk)         │
        │      │ writing_style    │     │ document_id (fk)     │
        │      │ genres (jsonb)   │     │ interaction_type     │
        │      │ influences       │     │ prompt               │
        │      │ profession       │     │ response             │
        │      │ goals (jsonb)    │     │ tokens_used          │
        │      │ tone_preferences │     │ model_used           │
        │      │ vocabulary_level │     │ feedback (enum)      │
        │      │ ai_personality   │     │ created_at           │
        │      │ version          │     └──────────────────────┘
        │      │ created_at       │
        │      │ updated_at       │
        │      └──────────────────┘
        │
        │      ┌──────────────────┐     ┌──────────────────────┐
        ├─────<│ token_transactions│     │  writing_sessions    │
        │      ├──────────────────┤     ├──────────────────────┤
        │      │ id (uuid)        │     │ id (uuid)            │
        │      │ user_id (fk)     │     │ user_id (fk)         │
        │      │ amount (+/-)     │     │ document_id (fk)     │
        │      │ type (enum)      │     │ started_at           │
        │      │ description      │     │ ended_at             │
        │      │ reference_id     │     │ words_written        │
        │      │ created_at       │     │ ai_suggestions_used  │
        │      └──────────────────┘     │ voice_minutes        │
        │                               │ mood_rating (1-5)    │
        │      ┌──────────────────┐     │ session_notes        │
        └─────<│  subscriptions   │     │ created_at           │
               ├──────────────────┤     └──────────────────────┘
               │ id (uuid)        │
               │ user_id (fk)     │
               │ plan (enum)      │
               │ status           │
               │ tokens_per_month │
               │ current_period_start│
               │ current_period_end │
               │ stripe_sub_id    │
               │ created_at       │
               └──────────────────┘
```

### 4.2 Enumerations

```
doc_type:       essay | article | story | paper | note | book_chapter | letter | report | other
doc_status:     draft | in_progress | review | final | archived
user_role:      user | premium | admin | super_admin
plan:           free | starter | professional | unlimited
token_tx_type:  purchase | usage | bonus | refund | subscription_credit
interaction:    suggestion | completion | rewrite | research | brainstorm | feedback
feedback:       helpful | neutral | unhelpful | dismissed
```

### 4.3 Why Not GitHub for Storage?

The original idea of creating a GitHub repo per user has several critical issues:

| Concern | Detail |
|---|---|
| **ToS violation** | Programmatic creation of GitHub accounts is prohibited |
| **API rate limits** | 5,000 req/hour authenticated; insufficient for real-time saves |
| **Cost** | GitHub API at scale is impractical; private repos need paid plans |
| **Latency** | Git operations add 200-500ms per save vs. <10ms for DB writes |
| **Complexity** | Managing SSH keys, tokens, and git operations per user is fragile |

### Recommended Alternative: Database-native versioning

Store document versions directly in PostgreSQL with:

- **Full content snapshots** for each explicit save (like a git commit)
- **JSONB diffs** between versions (computed via `diff-match-patch` or `json-diff`)
- **Version metadata**: timestamp, word count delta, AI interaction summary
- **Sync flag**: `is_synced` marks versions that have been "pushed" (analyzed by AI for profile learning)

This gives the same conceptual model (local edits → sync → AI learns) without the infrastructure burden. The "sync" button triggers background analysis, not a git push.

**Optional future enhancement**: Export to git repo on demand (GitHub/GitLab integration as a premium feature for writers who want public version history).

---

## 5. Authentication & Onboarding

### 5.1 Authentication Flow

```
User clicks "Sign in with Google"
  → OAuth 2.0 Authorization Code flow
  → Backend validates token with Google
  → If new user → create account → redirect to Onboarding Wizard
  → If existing user → issue JWT (access + refresh tokens) → redirect to Dashboard
```

- **Providers**: Google OAuth 2.0, GitHub OAuth (optional), email/password (with email verification)
- **Token strategy**: Short-lived access token (15 min) + long-lived refresh token (7 days) in httpOnly cookie
- **Session management**: Redis-backed sessions with device tracking

### 5.2 Onboarding Wizard (First Sign-in)

A 4-5 step wizard that builds the initial **Writer Profile**. Each step is one screen, conversational tone, skip-friendly.

| Step | Question | Data Captured |
|---|---|---|
| 1. **Welcome** | "What should we call you?" | `display_name`, optional avatar |
| 2. **Identity** | "What best describes you?" (multi-select: student, journalist, novelist, researcher, professional, blogger, other) | `profession`, `writing_goals` |
| 3. **Style** | "What kind of writing do you do most?" (essay, fiction, academic, technical, creative non-fiction, poetry, mixed) | `genres`, `doc_type_preferences` |
| 4. **Influences** | "Name 2-3 writers or publications whose style you admire" (free text + suggestions) | `influences`, initial `tone_preferences` |
| 5. **AI Behavior** | "How active should your writing companion be?" (Slider: Silent → Subtle hints → Active suggestions → Full co-writing) | `ai_personality` level |

The profile is versioned — it evolves automatically as the AI observes writing patterns, and the user can manually adjust it in Settings.

---

## 6. Core Features

### 6.1 Document Management

- **Create**: New document with type selection (or auto-detect)
- **List**: Flat list (no folders — minimalist), sortable by date, name, type, word count
- **Search**: Full-text search across all documents
- **Archive**: Soft-delete with recovery
- **Export**: Markdown, PDF, DOCX, plain text
- **Import**: Paste text, upload `.md` / `.txt` / `.docx`

### 6.2 The Editor (Tiptap)

#### Base Capabilities
- Rich text: headings, bold, italic, blockquote, lists, links, code blocks
- Markdown shortcuts (e.g., `## ` for heading, `> ` for quote)
- Word count, reading time, character count (status bar)
- Focus mode (fade everything except current paragraph)
- Typewriter mode (current line always centered)

#### AI-Powered Extensions (Tiptap Custom Extensions)

| Extension | Trigger | Behavior |
|---|---|---|
| **Ghost Text** | Pause while typing (2-3 sec) | Shows faded AI continuation; Tab to accept, Esc to dismiss |
| **Inline Command** | Type `/` at start of line | Command palette: `/rewrite`, `/expand`, `/summarize`, `/translate`, `/tone:formal`, `/research` |
| **Margin Notes** | AI detects opportunity | Non-intrusive note appears in margin: style suggestion, factual flag, structural observation |
| **Voice Dictation** | Click mic button or hotkey (Ctrl+Shift+V) | Real-time transcription overlaid in editor; AI cleans up grammar and formatting |
| **Research Panel** | `/research [topic]` or voice command | Side panel with AI-generated research notes, sources, key points |
| **Brainstorm Mode** | Toggle in toolbar | Split view: left = notes/voice/bullet points; right = AI-generated prose from those inputs |

#### AI Control Modes (Inspired by Agent Control Patterns)

```
┌─────────────────────────────────────────────────┐
│  AI Activity Level        [===========|---]     │
│                                                  │
│  ○ Observer    — AI watches, learns, stays quiet │
│  ○ Advisor     — AI offers margin notes only     │
│  ◉ Collaborator — Ghost text + suggestions       │
│  ○ Co-writer   — AI actively drafts alongside    │
└─────────────────────────────────────────────────┘
```

The user can change this per-document or globally. The AI respects the setting but can gently "knock" (subtle UI indicator) if it has a high-confidence suggestion even in Observer mode.

### 6.3 Version History & Sync

#### Local Saves (Automatic)
- Auto-save every 30 seconds (debounced) to the API
- Each save creates a `doc_version` with `is_synced = false`
- Versions are lightweight: only content + timestamp

#### Sync ("Teach the AI")
- User clicks the **Sync** button (branded as "✦ Sync" or "Feed AI" — something that communicates value)
- Triggers a background job that:
  1. Analyzes all unsynced versions since last sync
  2. Computes writing pattern metrics (pace, vocabulary diversity, sentence structure evolution)
  3. Generates a diff summary: what changed, how the writing evolved
  4. Optionally asks the user: "How do you feel about this session?" (quick emoji rating + optional note)
  5. Updates the Writer Profile with new observations
  6. Marks versions as `is_synced = true`

#### What the AI Learns from Syncs

| Signal | Derived Insight |
|---|---|
| Vocabulary frequency | Preferred word register, jargon comfort |
| Sentence length distribution | Style tendencies (short/punchy vs. long/complex) |
| Edit patterns (what gets deleted/rewritten) | Self-correction habits, areas of uncertainty |
| Time between versions | Writing rhythm, productive hours |
| AI suggestion acceptance rate | Calibrate future suggestions |
| Emoji feedback on sessions | Correlate writing conditions with satisfaction |

### 6.4 Voice Integration

#### Mobile Experience
- When viewport ≤ 768px (or touch device detected), the editor transforms:
  - Full-screen voice interface with large mic button
  - Real-time transcription display
  - AI processes voice into structured text
  - User reviews and approves generated text
  - Minimal text editing (selection + basic formatting only)

#### Desktop Experience
- Voice is an **additive** input alongside keyboard
- Push-to-talk button in toolbar or persistent floating mic
- Voice commands understood contextually:
  - "Research the economic impact of remote work in 2025"
  - "Rewrite the last paragraph in a more formal tone"
  - "Start drafting an introduction based on my outline"
  - "What's a better word for 'important' here?"
- Voice input and keyboard input are non-conflicting — the AI keeps them in separate processing lanes

---

## 7. UI/UX Design System

### 7.1 Themes

#### Light Theme (Default)
```
--bg-primary:      #FAFAF9    (warm off-white)
--bg-secondary:    #F5F5F4    (stone-50)
--bg-editor:       #FFFFFF
--text-primary:    #1C1917    (stone-900)
--text-secondary:  #78716C    (stone-500)
--accent:          #6366F1    (indigo-500)
--accent-soft:     #EEF2FF    (indigo-50)
--border:          #E7E5E4    (stone-200)
--ai-ghost:        #A5B4FC40  (indigo-300, 25% opacity)
--ai-highlight:    #C7D2FE    (indigo-200)
```

#### Dark Theme
```
--bg-primary:      #1C1917    (stone-900)
--bg-secondary:    #292524    (stone-800)
--bg-editor:       #1C1917
--text-primary:    #FAFAF9    (stone-50)
--text-secondary:  #A8A29E    (stone-400)
--accent:          #818CF8    (indigo-400)
--accent-soft:     #312E81    (indigo-900)
--border:          #44403C    (stone-700)
--ai-ghost:        #6366F140  (indigo-500, 25% opacity)
--ai-highlight:    #4338CA    (indigo-700)
```

### 7.2 Typography

- **Editor font**: `'iA Writer Quattro'`, `'IBM Plex Mono'`, `'JetBrains Mono'`, monospace — for that "writer's tool" feel
- **UI font**: `'Inter'`, `-apple-system`, `'Segoe UI'`, sans-serif
- **Base size**: 18px in editor (comfortable for long writing sessions)
- **Line height**: 1.75 in editor (generous for readability)

### 7.3 Layout

```
Desktop:
┌──────────────────────────────────────────────────────┐
│ ◉ lexenlogos          [Doc Title]        [✦ Sync] [⚙]  │  ← Minimal header
├────────┬─────────────────────────────────────────────┤
│        │                                             │
│  Doc   │           Editor Area                       │
│  List  │                                             │
│        │     [AI margin notes appear here →]         │
│  ─────│                                             │
│  + New │                                             │
│        │                                             │
│        ├─────────────────────────────────────────────┤
│        │  Word: 1,247  ·  Read: 5 min  ·  ◉ Saved   │  ← Status bar
└────────┴─────────────────────────────────────────────┘

Mobile:
┌────────────────────┐
│ ☰  lexenlogos    [⚙]  │
├────────────────────┤
│                    │
│   🎙️ Tap to speak  │
│                    │
│  [Live transcript] │
│                    │
│  ──────────────── │
│  Recent context:   │
│  "...last paragraph│
│   of your essay"   │
│                    │
│  [Review Draft]    │
└────────────────────┘
```

### 7.4 Key UX Patterns

- **Cmd+K / Ctrl+K**: Universal command palette (create doc, search, settings, AI commands)
- **Transitions**: Subtle, 150ms ease-out (nothing flashy)
- **Loading states**: Skeleton screens, never spinners
- **Empty states**: Encouraging copy + illustration ("Your first masterpiece starts here")
- **Keyboard-first**: Every action reachable without mouse
- **Autosave indicator**: Small dot that briefly pulses on save (green = saved, amber = saving)

---

## 8. Plugin Architecture

Design the editor and AI interaction layer to support **future plugins** without rewriting core code.

### 8.1 Extension Points

```typescript
interface LexenlogosPlugin {
  id: string;
  name: string;
  version: string;
  
  // Lifecycle
  onActivate(context: PluginContext): void;
  onDeactivate(): void;
  
  // Editor integration
  tiptapExtensions?(): TiptapExtension[];
  
  // AI pipeline hooks
  beforeAIRequest?(prompt: string, context: DocumentContext): string;
  afterAIResponse?(response: string, context: DocumentContext): string;
  
  // UI slots
  toolbarItems?(): ToolbarItem[];
  sidebarPanels?(): SidebarPanel[];
  statusBarItems?(): StatusBarItem[];
  
  // Settings
  settingsSchema?(): SettingsSchema;
}
```

### 8.2 Example Future Plugins

| Plugin | Description |
|---|---|
| **Citation Manager** | Zotero/Mendeley integration for academic writing |
| **Publishing Pipeline** | Direct publish to Medium, Substack, WordPress |
| **Collaboration** | Real-time multi-user editing (Yjs/Hocuspocus) |
| **Analytics Dashboard** | Writing stats, streaks, productivity patterns |
| **Language Pack** | Multi-language support and translation assistance |
| **Markdown Export Pro** | Advanced export with custom templates |
| **Distraction Blocker** | Focus timer + website blocker integration |

---

## 9. Token Economy & Monetization

### 9.1 Token System

| Action | Token Cost |
|---|---|
| Ghost text suggestion (accepted) | 1 token |
| Inline command (`/rewrite`, `/expand`, etc.) | 3-5 tokens |
| Research query | 10 tokens |
| Brainstorm session (5 min) | 15 tokens |
| Voice transcription (per minute) | 5 tokens |
| Sync (profile learning) | 2 tokens |
| Document export | 0 tokens |

### 9.2 Subscription Plans

| Plan | Price | Monthly Tokens | Features |
|---|---|---|---|
| **Free** | $0 | 100 tokens | 3 documents, basic AI, no voice |
| **Starter** | $9/mo | 1,000 tokens | Unlimited docs, all AI features, voice |
| **Professional** | $19/mo | 5,000 tokens | Everything + priority AI, advanced analytics, export formats |
| **Unlimited** | $39/mo | Unlimited* | Everything + API access, custom AI personality, white-label export |

\* Fair use policy applies (e.g., 50,000 token equivalent cap).

### 9.3 Payment Integration

- **Stripe** for subscription management and one-time token purchases
- Token top-up packs: 500 tokens = $5, 2,000 tokens = $15
- Webhook-driven: Stripe events update `subscriptions` and `token_transactions` tables

---

## 10. AI Architecture

### 10.1 Model Strategy

| Use Case | Model | Rationale |
|---|---|---|
| Ghost text completions | GPT-4o-mini | Fast, cheap, sufficient for short continuations |
| Rewrites, expansions | GPT-4o | Higher quality for substantive edits |
| Research synthesis | GPT-4o | Needs reasoning and synthesis ability |
| Profile analysis | GPT-4o | Complex pattern recognition across versions |
| Voice transcription | Whisper (large-v3) | Best accuracy for varied accents |

### 10.2 Provider Abstraction

```typescript
interface AIProvider {
  complete(prompt: string, options: CompletionOptions): AsyncIterable<string>;
  transcribe(audio: Buffer, options: TranscribeOptions): Promise<string>;
  embed(text: string): Promise<number[]>;
}
```

This abstraction allows future swapping to Anthropic Claude, open-source models (Llama, Mistral), or self-hosted options without changing business logic.

### 10.3 Context Assembly

For every AI request, the system assembles a context window:

```
[System prompt: Writer profile summary]
[Document metadata: type, current word count, structure]
[Recent content: last 2000 tokens of document]
[Cursor position context: surrounding paragraphs]
[Session history: recent AI interactions in this session]
[User instruction or implicit trigger]
```

### 10.4 AI Behavior Rules

1. **Never insert text without user consent** (ghost text requires Tab to accept)
2. **Respect the activity level setting** — if Observer, only log observations for future syncs
3. **Adapt tone to document type** — formal for academic papers, creative for fiction
4. **Explain suggestions when asked** — "Why did you suggest this?" shows rationale
5. **Confidence gating** — only show suggestions above a confidence threshold (tunable)
6. **Rate limiting** — max 1 ghost text suggestion per 5 seconds to avoid distraction

---

## 11. Admin Dashboard Features

### 11.1 User Management
- User search (email, name, ID)
- View/edit user profiles
- Ban/unban users (with reason logging)
- Impersonate user (read-only, for debugging)
- Reset password / force re-authentication
- Adjust token balance manually (with audit trail)

### 11.2 Content Moderation
- Flagged content queue (AI-detected policy violations)
- Document review (read-only access with warrant/reason)
- Abuse reports from users

### 11.3 Analytics
- Active users (DAU/WAU/MAU)
- Documents created / words written (aggregate)
- Token consumption trends
- AI feature usage breakdown
- Subscription conversion funnel
- Revenue dashboard (Stripe integration)

### 11.4 System Operations
- API health monitoring
- Background job queue status (BullMQ dashboard)
- AI provider status and latency
- Database metrics
- Rate limit override per user
- Feature flags management

### 11.5 Notifications System
- In-app notifications (welcome, tips, feature announcements)
- Email notifications (subscription changes, security alerts)
- Admin broadcast messages
- Notification template management

---

## 12. Settings (User-facing)

### 12.1 Profile
- Display name
- Avatar (upload or Gravatar)
- Email (with verification on change)
- Connected accounts (Google, GitHub)
- Delete account (with data export)

### 12.2 Writing Preferences
- Default document type
- Editor font and size
- Theme (light / dark / system)
- AI activity level default
- Preferred language
- Auto-save interval

### 12.3 AI Companion
- View/edit Writer Profile (AI-generated observations + manual overrides)
- AI personality adjustment
- Suggestion frequency
- Ghost text enable/disable
- Margin notes enable/disable

### 12.4 Subscription & Billing
- Current plan and token balance
- Usage history
- Upgrade/downgrade plan
- Payment method management (Stripe Customer Portal)
- Invoice history

### 12.5 Privacy & Security
- Active sessions (with device info)
- Two-factor authentication (TOTP)
- Data export (GDPR compliance)
- Delete all data

---

## 13. API Design (REST + WebSocket)

### 13.1 REST Endpoints

```
Auth
  POST   /api/v1/auth/google          # Google OAuth callback
  POST   /api/v1/auth/github          # GitHub OAuth callback
  POST   /api/v1/auth/register        # Email registration
  POST   /api/v1/auth/login           # Email login
  POST   /api/v1/auth/refresh         # Refresh access token
  POST   /api/v1/auth/logout          # Invalidate session
  POST   /api/v1/auth/forgot-password # Request password reset

Users
  GET    /api/v1/users/me             # Current user profile
  PATCH  /api/v1/users/me             # Update profile
  DELETE /api/v1/users/me             # Delete account
  POST   /api/v1/users/me/avatar      # Upload avatar
  GET    /api/v1/users/me/sessions    # Active sessions

Writer Profile
  GET    /api/v1/profile              # Get writer profile
  PATCH  /api/v1/profile              # Update writer profile
  POST   /api/v1/profile/onboarding   # Complete onboarding wizard

Documents
  GET    /api/v1/documents            # List documents (paginated, sortable, searchable)
  POST   /api/v1/documents            # Create document
  GET    /api/v1/documents/:id        # Get document with current content
  PATCH  /api/v1/documents/:id        # Update document metadata
  DELETE /api/v1/documents/:id        # Soft-delete (archive)
  POST   /api/v1/documents/:id/export # Export (format: md|pdf|docx|txt)
  POST   /api/v1/documents/import     # Import file

Versions
  GET    /api/v1/documents/:id/versions           # List versions
  GET    /api/v1/documents/:id/versions/:vid       # Get specific version
  POST   /api/v1/documents/:id/versions            # Create version (save)
  POST   /api/v1/documents/:id/sync                # Trigger sync (AI learning)
  GET    /api/v1/documents/:id/versions/:vid/diff   # Get diff between versions

AI
  POST   /api/v1/ai/complete          # Text completion (streaming via SSE)
  POST   /api/v1/ai/command           # Execute inline command (/rewrite, /expand, etc.)
  POST   /api/v1/ai/research          # Research query
  POST   /api/v1/ai/brainstorm        # Start brainstorm session
  POST   /api/v1/ai/transcribe        # Voice-to-text (audio upload)
  POST   /api/v1/ai/feedback          # Rate an AI interaction

Tokens & Billing
  GET    /api/v1/billing/balance       # Current token balance
  GET    /api/v1/billing/usage         # Usage history
  GET    /api/v1/billing/subscription  # Current subscription
  POST   /api/v1/billing/checkout      # Create Stripe checkout session
  POST   /api/v1/billing/portal        # Create Stripe customer portal session
  POST   /api/v1/billing/webhook       # Stripe webhook handler

Settings
  GET    /api/v1/settings              # Get all user settings
  PATCH  /api/v1/settings              # Update settings

Admin (requires admin role)
  GET    /api/v1/admin/users           # List/search users
  GET    /api/v1/admin/users/:id       # User detail
  PATCH  /api/v1/admin/users/:id       # Edit user (ban, adjust tokens, etc.)
  GET    /api/v1/admin/analytics       # Dashboard analytics
  GET    /api/v1/admin/jobs            # Background job status
  POST   /api/v1/admin/notifications   # Send broadcast notification
  GET    /api/v1/admin/flags           # Feature flags
  PATCH  /api/v1/admin/flags/:key      # Toggle feature flag
```

### 13.2 WebSocket Events

```
Client → Server:
  editor:cursor-position     # For contextual AI awareness
  editor:content-update      # Debounced content changes
  ai:request-ghost-text      # Explicit ghost text request
  ai:cancel                  # Cancel in-progress AI operation
  voice:audio-chunk          # Streaming audio for transcription

Server → Client:
  ai:ghost-text              # Streaming ghost text tokens
  ai:margin-note             # New margin note suggestion
  ai:command-response        # Streaming command response
  voice:transcript-chunk     # Real-time transcription
  doc:saved                  # Save confirmation
  system:notification        # System notification
  tokens:updated             # Token balance changed
```

---

## 14. Security Considerations

| Area | Implementation |
|---|---|
| **Authentication** | OAuth 2.0 + JWT with refresh rotation |
| **Authorization** | Role-based (user, premium, admin, super_admin) |
| **Data encryption** | TLS 1.3 in transit, AES-256 at rest (database-level) |
| **Input validation** | Zod schemas on all endpoints, HTML sanitization on content |
| **Rate limiting** | Redis-based: 100 req/min general, 20 req/min AI endpoints |
| **CSRF** | SameSite cookies + CSRF tokens for mutations |
| **XSS** | Content Security Policy headers, DOMPurify on rendered content |
| **SQL injection** | Prisma ORM (parameterized queries) |
| **CORS** | Strict origin whitelist |
| **Audit logging** | All admin actions logged with actor, action, target, timestamp |
| **GDPR** | Data export, right to deletion, consent tracking |
| **2FA** | TOTP-based (Google Authenticator, Authy) |

---

## 15. Infrastructure & Deployment

### 15.1 Recommended Stack (Cost-Optimized)

| Service | Provider | Estimated Cost |
|---|---|---|
| **Web + Admin hosting** | Vercel (free tier) or Cloudflare Pages | $0 |
| **API hosting** | Railway.app or Render.com | $5-7/mo (starter) |
| **Database** | Neon (serverless PostgreSQL, free tier: 0.5GB) | $0-19/mo |
| **Redis** | Upstash (serverless Redis, free tier: 10K commands/day) | $0-10/mo |
| **File storage** | Cloudflare R2 (10GB free) or AWS S3 | $0-5/mo |
| **AI API** | OpenAI (pay-per-use) | Variable (pass-through to users via tokens) |
| **Email** | Resend (free tier: 3K emails/month) | $0 |
| **Payments** | Stripe (2.9% + 30¢ per transaction) | Transaction-based |
| **Domain** | Any registrar | ~$12/year |
| **DNS + CDN** | Cloudflare (free tier) | $0 |

**Estimated monthly infrastructure cost at launch: $5-25/month**

### 15.2 Environment Configuration

```
.env.example:
  # App
  NODE_ENV=development
  PORT=3001
  FRONTEND_URL=http://localhost:5173
  ADMIN_URL=http://localhost:5174
  
  # Database
  DATABASE_URL=postgresql://user:pass@localhost:5432/lexenlogos
  
  # Redis
  REDIS_URL=redis://localhost:6379
  
  # Auth
  JWT_SECRET=<random-256-bit>
  JWT_REFRESH_SECRET=<random-256-bit>
  GOOGLE_CLIENT_ID=
  GOOGLE_CLIENT_SECRET=
  GITHUB_CLIENT_ID=
  GITHUB_CLIENT_SECRET=
  
  # AI
  OPENAI_API_KEY=
  
  # Storage
  S3_BUCKET=
  S3_REGION=
  S3_ACCESS_KEY=
  S3_SECRET_KEY=
  
  # Payments
  STRIPE_SECRET_KEY=
  STRIPE_WEBHOOK_SECRET=
  
  # Email
  RESEND_API_KEY=
```

### 15.3 CI/CD Pipeline

```
GitHub Actions:
  on push to main:
    → Lint (ESLint + Prettier)
    → Type check (tsc --noEmit)
    → Unit tests (Vitest)
    → Integration tests (Vitest + testcontainers for PostgreSQL)
    → E2E tests (Playwright — web app only)
    → Build all three apps
    → Deploy API to Railway/Render
    → Deploy web to Vercel/Cloudflare
    → Deploy admin to Vercel/Cloudflare
    → Run database migrations (prisma migrate deploy)
```

---

## 16. Testing Strategy

### 16.1 Coverage Targets

| Layer | Target | Tool |
|---|---|---|
| API unit tests | 90%+ | Vitest |
| API integration tests | 85%+ | Vitest + Supertest + Testcontainers |
| Web component tests | 80%+ | Vitest + React Testing Library |
| E2E (critical paths) | Key flows | Playwright |
| Admin component tests | 75%+ | Vitest + React Testing Library |

### 16.2 Critical Test Paths (E2E)

1. Sign up → Onboarding wizard → Create first document → Write → Save
2. Sign in → Open existing document → Edit → Sync → Verify AI profile update
3. AI ghost text → Accept → Verify token deduction
4. Voice input on mobile viewport → Review → Approve
5. Subscription upgrade → Verify token balance increase
6. Admin: Search user → Ban → Verify user cannot access app

---

## 17. Documentation Deliverables

| Document | Location | Description |
|---|---|---|
| `README.md` | Root | Project overview, quick start, architecture summary |
| `web/README.md` | web/ | Frontend setup, component structure, theming guide |
| `api/README.md` | api/ | Backend setup, API overview, environment config |
| `admin/README.md` | admin/ | Admin dashboard setup and usage |
| `docs/ARCHITECTURE.md` | docs/ | Detailed architecture decisions and rationale |
| `docs/API.md` | docs/ | API reference (auto-generated from Swagger + manual notes) |
| `docs/DATA-MODEL.md` | docs/ | Database schema documentation |
| `docs/DEPLOYMENT.md` | docs/ | Step-by-step deployment guide |
| `docs/CONTRIBUTING.md` | docs/ | Development workflow, code standards, PR process |
| `docs/PLUGIN-GUIDE.md` | docs/ | How to build Lexenlogos plugins |
| Swagger UI | /api/docs | Interactive API documentation (live) |

---

## 18. Project Structure

```
lexenlogos/
├── README.md
├── package.json                  # Workspace root (npm workspaces)
├── turbo.json                    # Turborepo config (optional, for monorepo builds)
├── .env.example
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATA-MODEL.md
│   ├── DEPLOYMENT.md
│   ├── CONTRIBUTING.md
│   └── PLUGIN-GUIDE.md
├── packages/
│   └── shared/                   # Shared types, Zod schemas, constants
│       ├── package.json
│       ├── src/
│       │   ├── types/
│       │   ├── schemas/
│       │   ├── constants/
│       │   └── index.ts
│       └── tsconfig.json
├── web/                          # Main writer application
│   ├── package.json
│   ├── README.md
│   ├── vite.config.ts
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   ├── index.html
│   ├── public/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── assets/
│   │   │   └── styles/
│   │   │       ├── globals.css
│   │   │       ├── themes.css       # CSS custom properties for theming
│   │   │       └── editor.css       # Tiptap-specific styles
│   │   ├── components/
│   │   │   ├── ui/                  # Reusable primitives (Button, Input, Dialog, etc.)
│   │   │   ├── layout/              # Shell, Sidebar, Header, StatusBar
│   │   │   ├── editor/              # Tiptap editor + custom extensions
│   │   │   ├── ai/                  # GhostText, MarginNote, CommandPalette, ResearchPanel
│   │   │   ├── voice/               # VoiceInput, TranscriptionOverlay
│   │   │   ├── documents/           # DocumentList, DocumentCard, CreateDialog
│   │   │   ├── onboarding/          # WizardSteps, ProgressIndicator
│   │   │   └── settings/            # SettingsPanels
│   │   ├── hooks/                   # Custom React hooks
│   │   ├── stores/                  # Zustand stores
│   │   ├── services/                # API client, WebSocket client
│   │   ├── lib/                     # Utilities, helpers
│   │   ├── types/                   # Frontend-specific types
│   │   └── __tests__/               # Component and integration tests
│   └── e2e/                         # Playwright E2E tests
├── api/                             # Backend API
│   ├── package.json
│   ├── README.md
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── index.ts                 # Entry point
│   │   ├── app.ts                   # Express app setup
│   │   ├── config/                  # Environment config, constants
│   │   ├── middleware/              # Auth, rate-limit, error-handler, validation
│   │   ├── routes/                  # Route definitions
│   │   │   ├── auth.routes.ts
│   │   │   ├── user.routes.ts
│   │   │   ├── document.routes.ts
│   │   │   ├── version.routes.ts
│   │   │   ├── ai.routes.ts
│   │   │   ├── billing.routes.ts
│   │   │   ├── settings.routes.ts
│   │   │   └── admin.routes.ts
│   │   ├── controllers/             # Request handlers
│   │   ├── services/                # Business logic
│   │   │   ├── auth.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── document.service.ts
│   │   │   ├── version.service.ts
│   │   │   ├── ai.service.ts
│   │   │   ├── profile-analyzer.service.ts
│   │   │   ├── billing.service.ts
│   │   │   └── notification.service.ts
│   │   ├── providers/               # AI provider abstraction
│   │   │   ├── ai-provider.interface.ts
│   │   │   └── openai.provider.ts
│   │   ├── jobs/                    # BullMQ job processors
│   │   │   ├── sync-analysis.job.ts
│   │   │   └── profile-update.job.ts
│   │   ├── websocket/               # Socket.IO handlers
│   │   ├── swagger/                 # Swagger configuration
│   │   ├── utils/                   # Helpers
│   │   └── __tests__/               # Unit and integration tests
│   └── vitest.config.ts
└── admin/                           # Admin dashboard
    ├── package.json
    ├── README.md
    ├── vite.config.ts
    ├── tsconfig.json
    ├── tailwind.config.ts
    ├── src/
    │   ├── main.tsx
    │   ├── App.tsx
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── layout/
    │   │   ├── users/
    │   │   ├── analytics/
    │   │   ├── moderation/
    │   │   ├── notifications/
    │   │   └── system/
    │   ├── hooks/
    │   ├── stores/
    │   ├── services/
    │   └── __tests__/
    └── vitest.config.ts
```

---

## 19. Implementation Phases

### Phase 1 — Foundation (MVP) ✅
- [x] Project scaffolding (monorepo, configs, CI)
- [x] Database schema + migrations
- [x] Auth (Google OAuth + JWT)
- [x] User CRUD + settings
- [x] Document CRUD + flat listing
- [x] Tiptap editor (basic rich text)
- [x] Auto-save + version creation
- [x] Light/dark theme
- [x] Basic responsive layout

### Phase 2 — AI Core ✅
- [x] OpenAI integration (provider abstraction)
- [x] Ghost text suggestions
- [x] Inline commands (`/rewrite`, `/expand`, `/summarize`, `/formal`, `/casual`, `/brainstorm`)
- [x] AI control modes (Observer → Co-writer selector in header)
- [x] Onboarding wizard + writer profile (5-step wizard)
- [x] Sync mechanism + background analysis
- [x] Token system (balance display, deduction, history)
- [x] AI Chat panel (sidebar, real-time conversation about document)
- [x] Notes bar (right sidebar, lifecycle: active/resolved/hidden, scroll-synced)
- [x] Merged bottom bar (status left, plugin action slots right)
- [x] Split sidebar layout (collapsible docs + AI chat)

### Phase 3 — Voice, Export/Import & UX Polish ✅
- [x] Voice input (Web Speech API for real-time transcription)
- [x] Whisper API fallback endpoint (backend, for browsers without Speech API)
- [x] Mobile-first voice interface (full-screen mic, transcript, insert/discard)
- [x] Desktop voice indicator (floating bar with live transcript, insert button)
- [x] Voice commands (via AI command pipeline: `/voice-insert` for cleanup)
- [x] Research command (`/research` in slash commands and AI chat)
- [x] Export: Markdown, Plain Text, HTML, Print/PDF (client-side)
- [x] Import: Markdown, TXT, HTML file upload (creates new document)
- [x] Command palette (Cmd+K / Ctrl+K) with document search, actions, AI commands
- [x] Focus mode (dims non-active paragraphs, toggle in bottom bar)
- [x] Extended slash commands: `/formal`, `/casual`, `/brainstorm`, `/research`

### Phase 4 — Monetization & Admin
- [ ] Stripe integration (subscriptions + token packs)
- [ ] Admin dashboard (user management, analytics)
- [ ] Notification system
- [ ] Content moderation tools
- [ ] Feature flags

### Phase 5 — Polish & Scale
- [ ] Plugin architecture implementation
- [ ] Brainstorm mode (split view)
- [ ] Comprehensive E2E test suite
- [ ] Performance optimization
- [ ] Documentation finalization
- [ ] Public launch preparation

---

## 20. Open Questions & Decisions

| # | Question | Options | Recommendation |
|---|---|---|---|
| 1 | Monorepo tool? | npm workspaces, Turborepo, Nx | **npm workspaces + Turborepo** — simple, fast, no lock-in |
| 2 | ORM? | Prisma, Drizzle, TypeORM | **Prisma** — best DX, migration system, type safety |
| 3 | Mobile strategy long-term? | PWA, React Native, Capacitor | **PWA first** → React Native if traction warrants native app |
| 4 | AI provider lock-in? | Single provider, abstraction layer | **Abstraction layer** — start with OpenAI, easy to add others |
| 5 | Real-time protocol? | WebSocket (Socket.IO), SSE, WebRTC (voice) | **Socket.IO** for AI streaming, **SSE** fallback, **WebRTC** for future real-time voice |
| 6 | Text storage format? | HTML (Tiptap native), Markdown, ProseMirror JSON | **ProseMirror JSON** in DB (native to Tiptap), export to other formats |
| 7 | Search implementation? | PostgreSQL full-text, Meilisearch, Typesense | **PostgreSQL full-text** initially → Meilisearch if needed |
| 8 | Hosting region? | US, EU, multi-region | **US East** initially → add regions based on user distribution |

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| **Ghost Text** | AI-generated text continuation shown as faded/transparent text ahead of cursor |
| **Margin Note** | Non-intrusive AI observation shown in the document margin |
| **Sync** | User-initiated action that triggers AI analysis of recent writing sessions |
| **Writer Profile** | AI-maintained model of user's writing style, preferences, and patterns |
| **Token** | Internal currency unit for AI feature usage |
| **Session** | A continuous writing period (from document open to close/idle timeout) |

---

*Document version: 1.0 — March 2026*
*Status: Specification — Ready for implementation*
