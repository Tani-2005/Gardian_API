# Guardian Security Monitoring System

## Overview

Guardian is a comprehensive security monitoring and dashboard system that provides real-time surveillance of security tools, threat detection, and system health monitoring. The application consists of a React-based frontend dashboard and a hybrid Node.js/Python backend that handles security tool discovery, process monitoring, and event logging. The system is designed to automatically discover installed security applications, monitor their status, and provide centralized control and visualization of security metrics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: shadcn/ui component library with Radix UI primitives for consistent, accessible interface elements
- **Styling**: Tailwind CSS with custom Guardian theme colors and design tokens
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Chart.js for data visualization including threat metrics, tool status, and system performance charts

### Backend Architecture
- **Primary Server**: Node.js with Express.js providing RESTful API endpoints
- **Security Engine**: Python-based monitoring system with FastAPI for advanced security operations
- **Data Layer**: In-memory storage with planned PostgreSQL integration using Drizzle ORM
- **File Structure**: Modular Python components (monitors.py, tools.py, logger.py) for security operations
- **Logging**: Structured JSON logging system for security events and system activities

### API Design
- **Tool Discovery**: `/api/tools` - Dynamic discovery of installed security applications
- **System Status**: `/api/status` - Real-time system health and security metrics
- **Security Logs**: `/api/logs` - Event logging and audit trail access
- **Action Control**: Tool start/stop operations and security actions

### Data Storage Solutions
- **Current**: In-memory storage for rapid prototyping and development
- **Planned**: PostgreSQL database with Drizzle ORM for persistent data storage
- **Schemas**: Comprehensive TypeScript schemas for security tools, events, processes, and system status
- **Migration**: Drizzle-kit configured for database schema management

### Security Monitoring Features
- **Dynamic Tool Discovery**: Cross-platform detection of security applications (ClamWin, Wireshark, Windows Defender, etc.)
- **Process Monitoring**: Real-time tracking of security-related processes using psutil
- **Event Logging**: Structured logging system with JSON formatting for security events
- **Threat Analysis**: Monitoring and visualization of security threats and system metrics

## External Dependencies

### Frontend Dependencies
- **UI Framework**: React 18 with TypeScript support
- **Component Libraries**: Radix UI primitives for accessible components
- **Charts**: Chart.js for data visualization
- **HTTP Client**: TanStack Query with fetch API for server communication
- **Styling**: Tailwind CSS with PostCSS processing

### Backend Dependencies
- **Node.js Runtime**: Express.js for API routing and middleware
- **Python Security Engine**: FastAPI for advanced security operations
- **System Monitoring**: psutil for cross-platform system and process monitoring
- **Database**: Drizzle ORM with planned PostgreSQL integration via Neon Database
- **Development Tools**: Vite for frontend development, esbuild for backend bundling

### Database Services
- **Production Database**: Neon Database (PostgreSQL) configured via DATABASE_URL environment variable
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Migrations**: Automated schema management with drizzle-kit

### Development Tools
- **Build System**: Vite for frontend, esbuild for backend production builds
- **Type Checking**: TypeScript with strict configuration across frontend and backend
- **Linting**: ESLint configuration for code quality
- **Package Management**: npm with lock file for dependency management