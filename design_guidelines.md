# PRD to Jira Automation App - Design Guidelines

## Design Approach

**Selected System:** Carbon Design System (IBM)  
**Rationale:** Purpose-built for enterprise data applications with complex workflows, regulatory requirements, and information-dense interfaces. Carbon excels at creating clear hierarchy in technical, governance-focused tools while maintaining professional credibility.

**Core Design Principles:**
- Clarity over decoration - every element serves a functional purpose
- Hierarchical information architecture for complex specification data
- Scannable layouts optimizing for rapid decision-making
- Governed, audit-safe aesthetic matching enterprise standards

---

## Typography

**Font Stack:** IBM Plex Sans (via Google Fonts CDN)

**Hierarchy:**
- Page Titles: 2xl, semibold (Enterprise-grade presence)
- Section Headers: xl, semibold  
- Card/Component Titles: lg, medium
- Body/Data Tables: base, regular
- Labels/Metadata: sm, medium
- Captions/Helper Text: xs, regular

**Special Treatment:**
- Requirement IDs (R1-R6): Monospace font (IBM Plex Mono), sm, medium weight, for technical precision
- Status indicators: Uppercase, xs, bold tracking

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16  
**Rationale:** Carbon's 8px grid system - creates consistent rhythm across dense data interfaces

**Container Strategy:**
- Main application: `max-w-7xl` with `px-8` horizontal padding
- Data tables/lists: Full bleed within container
- Cards: `p-6` internal padding for breathing room
- Form sections: `space-y-6` for clear field separation

---

## Component Library

### Navigation
**Top Navigation Bar:**
- Full-width header with application logo, primary actions ("New Conversion", "Export History")
- Secondary nav tabs for "Upload", "Review & Edit", "Traceability", "Export"
- User profile/settings in top-right corner

### Document Upload Interface
**Primary Upload Zone:**
- Large dropzone area (min-height: 400px) with dashed border
- Icon (from Heroicons - document-arrow-up-icon)
- Primary heading: "Upload Specification Documents"
- Supporting text listing accepted formats (PRD, Architecture, Sprint Plans, SDDD)
- Multiple file upload support with individual file cards showing:
  - Filename, file size, document type badge
  - Remove button (X icon)
  - Upload progress bar (0-100%)

### Data Tables
**Jira Issues Preview Table:**
- Sticky header row
- Columns: Issue Type | Issue Key | Summary | Component | Assignee | Requirement IDs | Status
- Alternating row backgrounds for scannability
- Action column with "Edit" and "View Details" buttons
- Pagination footer (rows per page selector)

### Traceability Dashboard
**Requirement Mapping Visualization:**
- Left panel: Source PRD requirements (R1-R6) as list items
- Center: Visual connection lines (SVG paths)
- Right panel: Generated Jira issues grouped by Epic
- Color coding by component (distinct but professional palette)

### Cards & Panels
**Specification Document Card:**
- Document icon (heroicons document-text)
- Title, upload timestamp, file size
- Parsed data summary: "15 Requirements | 6 Components | 3 Epics"
- "Reprocess" and "Delete" actions

**Status Summary Cards (Dashboard):**
- Grid of 4 cards showing metrics:
  - "Total Issues Generated" 
  - "Epics Created"
  - "Blocked Items"
  - "Ready for Export"
- Large number (3xl), label beneath (sm)

### Forms
**Manual Issue Edit Panel:**
- Sliding panel from right (overlay)
- Form fields for all Jira metadata:
  - Issue Type (dropdown)
  - Summary (text input)
  - Description (textarea, markdown support)
  - Acceptance Criteria (textarea)
  - Component (multi-select)
  - Assignee (searchable dropdown)
  - Requirement IDs (tag input)
- "Save Changes" primary button, "Cancel" secondary button

### Buttons & Actions
**Primary Actions:** Filled buttons for main workflows ("Generate Issues", "Export to CSV")  
**Secondary Actions:** Outlined buttons for auxiliary tasks ("Edit", "Reprocess")  
**Destructive Actions:** Red-tinted for "Delete", "Clear All"

### Status & Labels
**Workflow Status Badges:**
- Backlog: Gray background
- Ready: Blue background
- In Progress: Yellow/amber background
- In Review: Purple background
- Blocked: Red background
- Done: Green background

**Component Tags:** Small pill-shaped badges with distinct subtle backgrounds

### Icons
**Library:** Heroicons (via CDN)  
**Usage:**
- Document operations: document-text, document-arrow-up, folder-open
- Actions: pencil, trash, arrow-path (refresh)
- Status: check-circle, x-circle, exclamation-triangle
- Navigation: chevron-right, chevron-down

---

## Page Layouts

### Upload & Parse Page
Multi-step wizard layout:
1. Upload zone (centered, prominent)
2. Document list below (if files uploaded)
3. "Parse Documents" button (bottom-right, sticky)

### Review & Edit Page
Split layout:
- Left sidebar (30%): Filters (Component, Assignee, Issue Type), collapsed/expandable
- Main area (70%): Issues table with search bar above

### Traceability Page
Three-column layout:
- Requirements list (25%)
- Visual mapping canvas (50%)
- Jira issues tree (25%)

### Export Page
Centered content:
- Export configuration form (Jira instance details, custom field mappings)
- Preview section showing CSV structure
- Download buttons (CSV, JSON formats)

---

## Images

**Hero Section:** None - this is a utility application where immediate functionality takes priority over marketing imagery.

**Contextual Illustrations:**
- Empty states: Simple line illustrations for "No documents uploaded yet", "No issues generated"
- Error states: Friendly icon-based graphics for parsing failures

**Document Previews:** Thumbnail previews of uploaded PDFs in document cards (100x140px aspect ratio)

---

## Key Interaction Patterns

- **Progressive disclosure:** Complex metadata hidden in expandable rows/panels
- **Inline editing:** Click-to-edit for quick field updates in tables
- **Bulk actions:** Checkbox selection with bulk assign/delete operations
- **Optimistic UI:** Immediate feedback on actions with background processing indicators