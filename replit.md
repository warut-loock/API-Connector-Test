# REST API Tester - mkdev.eu

## Overview
A comprehensive web-based testing interface for the REST API at `https://appdev1.mkdev.eu/rapi.v1`. This tool allows developers to test all API endpoints with a clean, intuitive interface.

## Features

### Authentication Testing
- **User Registration** (/R): Test user registration with email, username, password, and language selection
- **Email Confirmation** (/CM): Two-step email verification process
- **Login** (/L): User authentication with automatic token management
- **Token Refresh** (/RT): Test token renewal functionality

### Content Posting
- **Post Content** (/PC): Comprehensive form supporting:
  - Text and HTML content
  - Links/URLs
  - Audio file uploads
  - Video file uploads
  - Permissions management (private, friends, blogs, groups, public)
  - Tag management (text and numeric IDs)
  - Notification sending configuration
  - Content placement options

### Response Viewer
- Real-time display of all API requests and responses
- JSON formatting with syntax highlighting
- Error code translation to German messages
- Request/response comparison view
- Color-coded success/error indicators

## Technology Stack

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- Shadcn UI components
- Wouter for routing
- Inter font (main UI)
- JetBrains Mono (code/tokens)

### Architecture
- Pure frontend application
- Direct API calls to external backend
- No backend server required
- All API calls go directly to https://appdev1.mkdev.eu/rapi.v1

## Design Principles
- Information clarity and scannability
- Efficient form workflows with minimal friction
- Clear visual feedback for API responses
- Technical aesthetic suitable for developer audience
- Material Design adapted for developer tools

## Recent Changes
- Initial implementation (November 2025)
- Complete REST API testing interface with all endpoints
- Comprehensive form validation and error handling
- Token management system
- Multi-format content upload support

## User Preferences
- German language interface
- Developer-focused UX
- Detailed API documentation references
