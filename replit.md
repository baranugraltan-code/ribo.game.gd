# Overview

This is a modern Roblox private servers website that allows users to discover and join private servers for various Roblox games. The platform features a purple-pink-blue gradient theme with a clean, modern interface that displays games and their associated private servers. Users can browse games, view server details, and join servers directly. The site includes user authentication, admin functionality for managing games and ads, and responsive design optimized for both desktop and mobile devices.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and caching
- **Styling**: Tailwind CSS with a custom purple-pink-blue gradient theme, Radix UI components for consistent design system
- **Form Handling**: React Hook Form with Zod for validation
- **Component Structure**: Modular component architecture with reusable UI components in `/components/ui/`

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with clear endpoint structure (`/api/*`)
- **Middleware**: Custom logging, JSON parsing, error handling, and JWT authentication
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Authorization**: Role-based access control with admin privileges

## Database Design
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL (configured for Neon serverless)
- **Schema**: Four main entities:
  - `users`: User accounts with admin flags
  - `games`: Roblox games with metadata
  - `servers`: Private servers linked to games and users
  - `adConfigs`: Advertisement configuration management
- **Relationships**: Proper foreign key relationships with cascade deletion

## Authentication & Authorization
- **Strategy**: JWT tokens stored in localStorage
- **Password Security**: bcrypt hashing with salt rounds
- **Session Management**: Token-based authentication with automatic header injection
- **Access Control**: Protected routes for admin functionality and user-specific operations

## Development & Build System
- **Development**: Vite dev server with HMR and React Fast Refresh
- **Production Build**: Vite for frontend, esbuild for backend bundling
- **TypeScript**: Strict mode enabled with proper path mapping
- **Code Quality**: ESM modules throughout, proper error boundaries

## UI/UX Design Patterns
- **Theme**: Custom CSS variables for consistent purple-pink-blue gradient theme
- **Responsive Design**: Mobile-first approach with Tailwind responsive utilities
- **Component Library**: Radix UI primitives with custom styling
- **Loading States**: Skeleton components and proper loading indicators
- **Error Handling**: Toast notifications for user feedback

# External Dependencies

## Core Framework Dependencies
- **React 18**: Frontend framework with hooks and modern patterns
- **Express.js**: Backend web framework for API routes
- **TypeScript**: Static typing throughout the application
- **Vite**: Frontend build tool and development server

## Database & ORM
- **Drizzle ORM**: Type-safe database operations and migrations
- **@neondatabase/serverless**: PostgreSQL serverless connection with WebSocket support
- **drizzle-zod**: Schema validation integration

## UI & Styling
- **Tailwind CSS**: Utility-first CSS framework
- **Radix UI**: Comprehensive set of low-level UI primitives
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Component variant management

## Authentication & Security
- **bcrypt**: Password hashing and verification
- **jsonwebtoken**: JWT token generation and verification
- **connect-pg-simple**: PostgreSQL session store

## Form & Validation
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation and schema definition
- **@hookform/resolvers**: Integration between React Hook Form and Zod

## Development Tools
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **ws**: WebSocket implementation for database connections

## Routing & State Management
- **wouter**: Lightweight React router
- **@tanstack/react-query**: Server state management and caching

## Date & Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional CSS class management
- **tailwind-merge**: Tailwind class merging utility