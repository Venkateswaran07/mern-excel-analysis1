# replit.md

## Overview

ExcelFlow Analytics is a comprehensive web application designed for Excel file management and data visualization. The platform allows users to upload Excel files for admin approval, then create interactive charts and analytics from the approved data. It features a role-based system with three tiers: regular users, admins, and super admins, each with specific permissions and capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built with React and TypeScript, utilizing a modern component-based architecture. The UI framework is shadcn/ui with Radix UI primitives, styled using Tailwind CSS with a custom design system. The application uses Wouter for client-side routing and TanStack Query for state management and API communication. Chart.js with react-chartjs-2 provides interactive data visualization capabilities.

### Backend Architecture
The server follows a RESTful API design built on Express.js with TypeScript. The application uses a middleware-based authentication system with JWT tokens and bcrypt for password hashing. Role-based access control is implemented throughout the API endpoints, with separate middleware for different permission levels. File uploads are handled using Multer with server-side Excel parsing via the xlsx library.

### Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes three main entities: users (with role-based permissions), excel_files (with approval workflow), and charts (linked to approved files). The database is hosted on Neon, a serverless PostgreSQL platform.

### Authentication & Authorization
The system implements JWT-based authentication with role-based access control. Three user roles are supported: 'user' (can upload files and create charts), 'admin' (can approve/reject files, pending super admin approval), and 'superadmin' (full system access). Password security is ensured through bcrypt hashing, and middleware functions enforce role-specific permissions across API endpoints.

### File Management System
Excel file uploads are processed through a secure upload system with file type validation and size limits. Files go through an approval workflow where admins can approve or reject uploads. The system extracts column headers and metadata from Excel files for chart generation. File storage is handled locally with configurable upload directories.

### Chart Generation Engine
The application features a dynamic chart generation system that allows users to create various chart types (bar, line, pie, scatter) from approved Excel data. The system parses Excel files server-side and provides column mapping for chart axes. Chart configurations are stored in the database for persistence and sharing.

## External Dependencies

### Core Technologies
- **React 18**: Frontend framework with modern hooks and concurrent features
- **Express.js**: Backend web application framework
- **TypeScript**: Type safety across the entire application stack
- **Vite**: Build tool and development server with HMR support

### Database & ORM
- **Neon Database**: Serverless PostgreSQL hosting platform
- **Drizzle ORM**: Type-safe database operations and migrations
- **@neondatabase/serverless**: WebSocket-based database driver for Neon

### UI & Styling
- **shadcn/ui**: Component library built on Radix UI primitives
- **Radix UI**: Unstyled, accessible UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: SVG icon library

### Authentication & Security
- **jsonwebtoken**: JWT token generation and validation
- **bcryptjs**: Password hashing and verification
- **Multer**: File upload middleware for Express

### Data Visualization
- **Chart.js**: Canvas-based charting library
- **react-chartjs-2**: React wrapper for Chart.js

### Data Processing
- **xlsx (SheetJS)**: Excel file parsing and manipulation
- **uuid**: Unique identifier generation for file names

### State Management & API
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition

### Development Tools
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development features