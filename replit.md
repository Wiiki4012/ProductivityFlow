# PomodoroFlow - Focus & Task Management Application

## Overview

PomodoroFlow is a full-stack task management and productivity application that combines task organization with the Pomodoro Technique for enhanced focus and time management. The application helps users break down their work into manageable chunks, track their productivity, and analyze their performance over time.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and caching
- **Styling**: Tailwind CSS with custom design system using Radix UI components
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Components**: Custom component library built on Radix UI primitives

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for Neon serverless)
- **API Design**: RESTful API with structured route handlers
- **Session Management**: PostgreSQL-based session storage

### Development Architecture
- **Monorepo Structure**: Organized into `client/`, `server/`, and `shared/` directories
- **Code Sharing**: Common schemas and types shared between frontend and backend
- **Development Server**: Vite development server with Express API proxy
- **Type Safety**: Full TypeScript coverage across the entire stack

## Key Components

### Task Management System
- **CRUD Operations**: Create, read, update, and delete tasks
- **Task Properties**: Title, description, priority, due dates, categories, Pomodoro estimates
- **Task Status Tracking**: Pending, in progress, completed, rescheduled, deleted
- **Task Actions**: Complete with reflection, reschedule with reason, delete with reason

### Pomodoro Timer System
- **Timer Functionality**: Configurable Pomodoro sessions with break intervals
- **Session Types**: Work sessions, short breaks, and long breaks
- **Session Tracking**: Start time, end time, duration, completion status
- **User Preferences**: Customizable timer lengths and auto-start options

### Analytics and Reporting
- **Performance Metrics**: Completion rates, focus time tracking, task categorization
- **Time-based Analytics**: Daily, weekly, and custom date range reporting
- **Visual Charts**: Completion trends, focus time distribution, category breakdowns
- **Progress Tracking**: Pomodoro count per task, daily targets

### Calendar Integration
- **Task Scheduling**: Visual calendar view for task due dates
- **Time Blocking**: Schedule tasks in specific time slots
- **Date Management**: Due date tracking with overdue indicators

## Data Flow

### Client-Server Communication
1. **API Requests**: Frontend makes HTTP requests to Express backend
2. **Data Validation**: Zod schemas validate data on both client and server
3. **Database Operations**: Drizzle ORM handles PostgreSQL interactions
4. **Response Caching**: React Query caches server responses for optimal performance
5. **Real-time Updates**: Optimistic updates with cache invalidation

### State Management Flow
1. **Server State**: React Query manages all server-side data
2. **Component State**: Local React state for UI interactions
3. **Form State**: React Hook Form with Zod validation
4. **Loading States**: Custom loading provider with skeleton UI components

### User Interaction Flow
1. **Task Creation**: Form submission → validation → API call → cache update
2. **Pomodoro Sessions**: Timer start → session creation → periodic updates → completion
3. **Analytics**: Data aggregation → chart rendering → export capabilities

## External Dependencies

### Core Libraries
- **React Ecosystem**: React, React DOM, React Hook Form
- **Data Fetching**: TanStack React Query for server state
- **Validation**: Zod for runtime type validation
- **Date Handling**: date-fns for date manipulation and formatting
- **Charts**: Recharts for analytics visualization

### UI Framework
- **Component Library**: Radix UI primitives for accessible components
- **Styling**: Tailwind CSS with custom design tokens
- **Icons**: Lucide React for consistent iconography
- **Animations**: CSS-based animations with Tailwind utilities

### Backend Dependencies
- **Web Framework**: Express.js for HTTP server
- **Database**: Drizzle ORM with PostgreSQL driver
- **Session Management**: connect-pg-simple for PostgreSQL sessions
- **Development**: tsx for TypeScript execution

### Development Tools
- **Build Tool**: Vite with React plugin
- **TypeScript**: Full type safety across the stack
- **Linting**: ESLint with TypeScript support
- **Package Management**: npm with lockfile

## Deployment Strategy

### Production Build
- **Frontend**: Vite builds optimized React application to `dist/public`
- **Backend**: esbuild bundles Express server to `dist/index.js`
- **Static Assets**: Frontend served as static files from Express

### Environment Configuration
- **Database**: PostgreSQL connection via `DATABASE_URL` environment variable
- **Development**: Local development with hot reload via Vite
- **Production**: Single Node.js server serving both API and frontend

### Database Management
- **Schema Migrations**: Drizzle Kit for database schema management
- **Development Setup**: `db:push` command for schema synchronization
- **Production**: Migration-based deployment strategy

The application follows a modern full-stack architecture with strong typing, efficient state management, and a component-based UI design. The separation of concerns between client, server, and shared code ensures maintainability while the use of established libraries provides reliability and developer experience.