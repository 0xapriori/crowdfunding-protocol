# Frontend - Dominant Assurance Crowdfunding Protocol

## Overview
This is a Next.js frontend for a dominant assurance crowdfunding protocol built on Ethereum. The platform enables risk-free crowdfunding where backers either get rewards if campaigns succeed, or receive bonus refunds if they fail.

## Key Features Implemented

### 🏗️ Core Infrastructure
- **Next.js 16** with TypeScript and Tailwind CSS
- **Web3 Integration** using Wagmi v3 and Viem v2  
- **State Management** with Zustand stores
- **Wallet Connection** via RainbowKit with multiple connectors
- **Network Support** for Sepolia testnet

### 📄 Pages & Components
- **Homepage** with value proposition and feature showcase
- **Campaign Discovery** with filtering, search, and grid layout
- **Campaign Details** with contribution modal and progress tracking
- **Campaign Creation** with multi-step form and validation
- **User Dashboard** with portfolio overview and contribution history
- **Conditional Intents** with automated contribution rules

### 💡 Unique Features
- **Always Profitable**: Users either get rewards (success) or bonus refunds (failure)
- **Conditional Intent System**: Automated contribution rules based on various conditions
- **Intent Monitoring**: Real-time execution of user-defined contribution strategies
- **Bonus Calculations**: Dynamic bonus rate calculations and refund projections
- **Win-Win Visualization**: Clear display of outcomes for backers

### 🧪 Testing & Deployment
- **Jest Testing Framework** with React Testing Library
- **TypeScript Type Checking** with strict mode
- **Build Optimization** for production deployment
- **Vercel Configuration** for seamless deployment
- **Development Server** running on localhost:3000

## Project Structure
```
src/
├── app/                 # Next.js app router pages
├── components/          # Reusable React components
│   ├── campaigns/       # Campaign-related components
│   ├── dashboard/       # User dashboard components
│   ├── intent/         # Conditional intent system
│   └── layout/         # Layout and navigation
├── lib/                # Utilities and configurations
├── store/              # Zustand state management
└── types/              # TypeScript type definitions
```

## Available Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production  
- `npm run start` - Start production server
- `npm run test` - Run Jest tests
- `npm run typecheck` - TypeScript type checking
- `npm run lint` - ESLint code checking

## Environment Configuration
The app requires these environment variables in `.env.local`:
- `NEXT_PUBLIC_SEPOLIA_RPC_URL` - Sepolia testnet RPC URL
- `NEXT_PUBLIC_FACTORY_ADDRESS` - CampaignFactory contract address
- `NEXT_PUBLIC_INTENT_MANAGER_ADDRESS` - IntentManager contract address

## Contract Integration
The frontend integrates with deployed smart contracts:
- **CampaignFactory**: `0x79770c0d3163aF281593633d826ef58f78AB0313`
- **IntentManager**: `0xe839b61d3158a6109611C2Afb6463D2dCE6C6Eeb`

## State Management
Uses Zustand with three main stores:
- **CampaignStore**: Campaign data, filtering, and search
- **UserStore**: User portfolio and contribution tracking  
- **AppStore**: Global UI state and notifications

## Testing Infrastructure
- Jest configuration with jsdom environment
- React Testing Library for component testing
- Mocked Web3 hooks for isolated testing
- TypeScript support with proper type definitions

## Conditional Intent System
Advanced feature allowing users to set up automated contribution rules:
- **Threshold-based**: Trigger on funding percentages
- **Time-based**: Execute based on time remaining
- **Category-based**: Filter by campaign categories
- **Bonus-based**: React to bonus rate changes
- **Creator-based**: Target specific creators
- **Identity-based**: Respond to contributor actions

## Current Status
✅ **Complete Frontend Implementation**
- All core features implemented and functional
- Development server running successfully
- Build process working without errors
- Testing infrastructure configured
- Deployment configuration ready

The frontend provides a complete user interface for the dominant assurance crowdfunding protocol with all major features implemented and ready for production deployment.