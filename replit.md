# Enterprise PRD to Jira Automation App

## Overview
A specification-driven development (SDDD) tool that transforms formal product specifications (PRD, Architecture docs, Sprint Plans, SDDD documents) into governed, execution-ready Jira backlogs with full traceability, automatic team assignment, dependency detection, compliance gating, and CSV/JSON export functionality.

## Current State
- **Phase**: MVP Complete
- **Last Updated**: December 2024
- **Status**: All core features implemented and running

## Project Architecture

### Technology Stack
- **Frontend**: React 18 with TypeScript, Vite, TanStack Query, wouter routing
- **Backend**: Express.js with TypeScript
- **AI Integration**: OpenAI GPT-4.1 (via Replit AI Integrations - billed to credits)
- **Jira Integration**: jira.js library with Replit Connector
- **Styling**: Tailwind CSS with shadcn/ui components, Carbon Design System aesthetic
- **Fonts**: IBM Plex Sans (body) and IBM Plex Mono (code)
- **Storage**: In-memory (MemStorage) - data resets on server restart
- **Database**: PostgreSQL available but not yet integrated

### Architecture Components (Fixed)
1. User Interaction Layer → Frontend Developer
2. Conversational Engine → ML Specialist
3. Integration Layer → Backend Developer
4. Escalation Management → Backend Developer
5. Data Security & Compliance → Security Analyst
6. Monitoring & Analytics → Backend Developer

## File Structure

```
/client/src
  /pages
    - upload.tsx       # Document upload with drag-and-drop
    - review.tsx       # Issue review and edit page
    - traceability.tsx # Requirements traceability dashboard
    - export.tsx       # CSV/JSON export page
  /components
    - issues-table.tsx # Reusable issues data table
    /layout
      - header.tsx     # Navigation header with tabs
/server
  - routes.ts         # API endpoints
  - storage.ts        # In-memory storage implementation
  - parser.ts         # OpenAI-powered document parsing
  - jira-client.ts    # Jira API client wrapper
/shared
  - schema.ts         # TypeScript types and Zod schemas
```

## Key Features

### 1. Document Upload
- Drag-and-drop file upload zone
- Supports PRD, Architecture, Sprint Plans, SDDD documents
- Text file parsing with content extraction
- Real-time processing status indicators

### 2. AI-Powered Parsing
- Uses GPT-4.1 for specification analysis
- Extracts requirements with IDs (R1, R2, etc.)
- Generates Epic/Story/Task hierarchy
- Maps items to architecture components
- Detects compliance-impacting items
- Identifies dependencies

### 3. Review & Edit
- Filterable data table with all issues
- Sort by type, component, status
- In-line editing capability
- Status management (Backlog, To Do, In Progress, Done, Blocked)
- Story points estimation

### 4. Traceability
- Visual requirement-to-issue mapping
- Component-based coverage display
- Compliance impact indicators
- Source document references

### 5. Export
- CSV format for Jira import
- JSON format for API integration
- Preview before download
- All SDDD metadata preserved

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/parse | Parse documents with AI |
| GET | /api/issues | Get all generated issues |
| GET | /api/issues/:id | Get single issue |
| PATCH | /api/issues/:id | Update issue |
| GET | /api/traceability | Get requirements + issues |
| GET | /api/requirements | Get parsed requirements |
| GET | /api/export/csv | Download CSV export |
| GET | /api/export/json | Download JSON export |
| GET | /api/jira/projects | Get Jira projects (connector) |
| GET | /api/documents | Get uploaded documents |
| DELETE | /api/documents/:id | Remove document |

## User Preferences
- Enterprise-grade professional aesthetic (Carbon Design System)
- IBM Plex font family
- Gray/slate color palette
- Minimal, information-dense UI
- SDDD traceability is critical requirement

## Environment Variables
- `AI_INTEGRATIONS_OPENAI_API_KEY` - Auto-configured by Replit
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - Auto-configured by Replit
- `DATABASE_URL` - PostgreSQL connection string
- Jira connector configured via Replit Connectors

## Development Notes
- OpenAI calls are billed to Replit credits (no API key needed)
- In-memory storage used for simplicity - data resets on restart
- Jira connector requires user authentication
