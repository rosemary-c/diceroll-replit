# Craps Game Application

## Overview

This is a full-stack web application that simulates a Las Vegas-style craps game. Built with modern technologies, it provides an authentic casino experience with real-time betting, dice rolling, and game state management. The application features a React frontend with a sophisticated UI using shadcn/ui components and a Node.js/Express backend with in-memory storage for game data.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Styling**: Tailwind CSS with custom casino-themed design system including felt green backgrounds, gold accents, and authentic casino colors
- **UI Components**: shadcn/ui component library providing consistent, accessible design patterns
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js for RESTful API endpoints
- **Database Layer**: Drizzle ORM with PostgreSQL schema definitions, though currently using in-memory storage for development
- **API Design**: RESTful endpoints for game sessions, betting, and dice rolling operations
- **Middleware**: Custom logging and error handling for API requests

### Game Logic Implementation
- **Rules Engine**: Comprehensive craps rules implementation including all standard bet types (pass line, don't pass, come, field, place bets, proposition bets)
- **Bet Validation**: Real-time bet amount validation and adjustment based on chip values
- **Game State Management**: Proper tracking of come-out rolls, point phase, and bet outcomes
- **Payout Calculations**: Accurate payout ratios for all bet types matching Vegas casino rules

### Data Models
- **Game Sessions**: Track player bankroll, game state (come-out vs point), current point, and session statistics
- **Game Bets**: Store active bets with type, amount, and status tracking
- **Dice Rolls**: Historical roll data with outcomes and associated bet results
- **Schema Validation**: Zod schemas for runtime type checking and data validation

### Development Infrastructure
- **Type System**: Shared TypeScript types between frontend and backend via workspace structure
- **Development Server**: Vite dev server with Express API integration for seamless full-stack development
- **Code Quality**: ESLint and TypeScript strict mode for consistent code standards
- **Path Aliases**: Configured import aliases for clean, maintainable code organization

## External Dependencies

### Database & ORM
- **Drizzle ORM**: Modern TypeScript ORM for PostgreSQL with type-safe database operations
- **@neondatabase/serverless**: Serverless PostgreSQL driver for cloud database connectivity
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI & Styling
- **Radix UI**: Comprehensive set of low-level UI primitives for accessibility and customization
- **Tailwind CSS**: Utility-first CSS framework with custom casino theme configuration
- **Lucide React**: Modern icon library for consistent iconography
- **class-variance-authority**: Type-safe variant management for component styling

### Development & Build Tools
- **Vite**: Next-generation frontend build tool with HMR and optimized bundling
- **TypeScript**: Static type checking for enhanced developer experience
- **React Hook Form**: Performant forms with easy validation
- **date-fns**: Modern date utility library for time formatting

### Game-Specific Libraries
- **TanStack Query**: Powerful data synchronization for real-time game state updates
- **Wouter**: Minimalist routing library optimized for SPAs
- **React Query**: Server state caching and synchronization for smooth gameplay

The architecture prioritizes type safety, real-time updates, and authentic casino gameplay while maintaining clean separation of concerns between game logic, data persistence, and user interface components.

## Recent Updates

### January 13, 2025 - Betting System Implementation
- **Fixed Critical Payout Issue**: Resolved server-side betting logic where placeholder functions were preventing proper bet payouts
- **Complete Craps Rules**: Implemented full Las Vegas craps rules on server including all bet types, proper payouts, and game state transitions
- **Enhanced Table Layout**: Updated visual table layout to match authentic casino craps table design with proper betting area positioning
- **Visual Improvements**: Added prominent bankroll setting prompts when game is disabled, improved disabled state overlay
- **Proposition Bets**: Added complete proposition betting area with hard ways, any seven, any craps bets
- **Documentation**: Created comprehensive README.md with setup instructions, gameplay guide, and technical architecture overview

The game now fully supports authentic craps gameplay with working bet payouts, proper odds calculations, and real-time bankroll management.