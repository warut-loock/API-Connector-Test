# Design Guidelines: REST API Testing Interface

## Design Approach

**Selected Approach:** Design System - Material Design adapted for developer tools

**Justification:** This is a utility-focused application for API testing requiring clarity, efficiency, and information density. The interface prioritizes function over form, with emphasis on data entry, response visualization, and developer workflows.

**Key Principles:**
- Information clarity and scannability
- Efficient form workflows with minimal friction
- Clear visual feedback for API responses (success/error states)
- Technical aesthetic suitable for developer audience

## Typography

**Font Family:** 
- Primary: Inter (via Google Fonts CDN)
- Monospace: JetBrains Mono (for JSON, tokens, API endpoints)

**Hierarchy:**
- Page Title: text-2xl, font-semibold
- Section Headers: text-lg, font-semibold
- Tab Labels: text-sm, font-medium
- Form Labels: text-sm, font-medium
- Input Text: text-base
- JSON/Code: text-sm, monospace
- Helper Text: text-xs, text-gray-600

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8
- Component padding: p-4, p-6
- Section margins: mb-6, mb-8
- Input spacing: space-y-4
- Grid gaps: gap-4, gap-6

**Container Structure:**
- Max width: max-w-6xl mx-auto
- Page padding: px-4 md:px-6
- Card containers: rounded-lg with p-6

## Component Library

### Navigation & Structure
**Tab Navigation:**
- Horizontal tabs at top: Authentication | Post Content | View Responses
- Active tab: border-b-2 with accent indicator
- Tab content area with consistent p-6

### Forms
**Input Fields:**
- Full-width text inputs with rounded-md borders
- Label above input pattern (space-y-1)
- Consistent height: h-10 for text inputs
- Focus states with ring treatment

**Form Sections:**
- Grouped in cards with subtle borders
- Clear section headers with mb-4
- Vertical spacing between fields: space-y-4

**File Upload:**
- Bordered drop zone area with dashed outline
- File type indicator (Audio/Video/Image)
- Selected file preview with filename display

**Special Inputs:**
- Token displays: monospace font in read-only input with copy button
- Permission builder: Checkbox groups with nested ID inputs
- Tag input: Chip-style tags with add/remove functionality
- JSON textarea: Monospace, min-height for readability

### Buttons
**Primary Actions:** 
- Solid background, rounded-md, px-4 py-2
- Font-medium text

**Secondary Actions:**
- Border style, same sizing as primary

**Icon Buttons:**
- Square aspect (w-10 h-10), centered icons
- Used for copy, clear, refresh functions

### Data Display
**Response Viewer:**
- Distinct success/error containers
- JSON formatted with syntax highlighting simulation (monospace + indentation)
- Response code prominently displayed
- Collapsible sections for long responses

**Content Cards:**
- For displaying retrieved posts
- Image/video thumbnails when applicable
- Metadata display (name, description, tags)
- Compact layout with grid-cols-1 md:grid-cols-2

### Feedback Elements
**Loading States:**
- Spinner for API calls
- Disabled button states during requests

**Status Indicators:**
- Success: Green text/background tint
- Error: Red text/background tint
- Info: Blue for informational messages

**Toast Notifications:**
- Fixed position for API response feedback
- Auto-dismiss after 3 seconds

## Icons
Use **Heroicons** (outline style) via CDN for:
- Form field icons (envelope, user, key)
- Tab icons (shield, document, eye)
- Action icons (upload, copy, trash, plus)
- Status icons (check-circle, x-circle, information-circle)

## Component Specifications

### Registration Form
Vertical stack with: Email, Username, Password, Language dropdown (2-letter codes), Submit button

### Login Form  
Email/Username, Password, Submit - displays Auth Token and Refresh Token in copyable fields below on success

### Post Content Form
- Name and Description text inputs
- Content type selector: Radio buttons (Text/Link/Audio/Video)
- Conditional content input: Textarea for text/link, file upload for audio/video
- Message textarea (optional but present)
- Permission builder: Expandable section with type dropdown + ID input pairs
- Tag input: Text field with "Add Tag" button, displays added tags as removable chips
- "Where to put" section: Similar to permissions
- Submit button

### Response Display Area
Split layout: Left shows request summary, Right shows formatted JSON response with color-coded status

## Animations
Minimal - only tab transitions (smooth slide) and toast fade-in/fade-out

## Images
**No hero images** - This is a functional utility interface. Focus entirely on form layouts and data display.