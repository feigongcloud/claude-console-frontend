# 客户控制台 (Customer Management Console)

A sophisticated B2B management console with a distinctive "Financial Terminal" aesthetic, built with React, TypeScript, and Ant Design.

## 🎨 Design Philosophy

**Theme**: Financial Terminal - Inspired by professional trading terminals and high-end fintech dashboards.

**Key Visual Characteristics**:
- Dark-first theme with sharp contrast and precision
- IBM Plex Sans for UI text, IBM Plex Mono for numerical data
- Cyan/Amber/Mint accent colors (NOT generic purple gradients)
- Subtle glow effects and micro-animations
- Data-dense, professional layouts
- Grid-based mathematical precision

## 🚀 Tech Stack

- **Framework**: React 18 + TypeScript + Vite 7
- **UI Library**: Ant Design 5
- **Routing**: React Router DOM 7
- **Charts**: Recharts 3
- **HTTP Client**: Axios
- **State Management**: React Context (ready for expansion)
- **Styling**: CSS Variables + CSS Modules

## 📁 Project Structure

```
src/
├── assets/
│   └── fonts/                      # IBM Plex fonts (loaded from Google Fonts)
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx          # Main app layout wrapper
│   │   ├── Sidebar.tsx             # Left navigation sidebar
│   │   ├── TopBar.tsx              # Top navigation bar
│   │   └── *.css                   # Component styles
│   ├── common/                     # Reusable components (TODO)
│   └── domain/                     # Domain-specific components (TODO)
├── pages/
│   ├── Dashboard/                  # Dashboard overview
│   ├── Login/                      # Authentication
│   ├── Accounts/                   # Account management
│   ├── Tokens/                     # API token management
│   ├── Quotas/                     # Quota management (3 sub-pages)
│   ├── Billing/                    # Billing (3 sub-pages)
│   └── Tutorial/                   # Help documentation
├── services/                       # API service layer (TODO)
├── hooks/                          # Custom React hooks (TODO)
├── store/                          # State management (TODO)
├── utils/                          # Utility functions (TODO)
├── routes/
│   └── index.tsx                   # Route configuration
├── styles/
│   ├── variables.css               # CSS custom properties (theme tokens)
│   ├── global.css                  # Global styles and reset
│   ├── antd-theme.ts               # Ant Design theme config
│   └── antd-overrides.css          # Ant Design customizations
├── App.tsx                         # Root app component
└── main.tsx                        # Application entry point
```

## 🎯 Functional Modules

### 1. Login & Authentication
- Phone number-based login
- Password management (change/reset)
- Session management

### 2. Dashboard
- Master account quota overview (ring chart)
- Usage trend chart (7/30 days)
- Recent token activity
- Quick action buttons

### 3. Account Management
- CRUD operations for sub-accounts
- Sub-accounts cannot create other sub-accounts
- Cannot delete sub-account with active tokens
- Enable/disable account status

### 4. API Token Management
- Generate multiple tokens with custom names
- Token masking (full display only once after creation)
- Regenerate tokens (old token revoked)
- Delete tokens
- Copy to clipboard functionality

### 5. Quota Management
- **Master Account**: View purchased quota (read-only)
- **Sub-Account Quotas**: Set limits per sub-account
- **Token Quotas**: Set limits per token
- Auto-disable when quota exceeded

### 6. Billing Management
- **Overview**: Total quota, daily/weekly/monthly consumption
- **Account Billing**: Per sub-account breakdown
- **Token Billing**: Per token breakdown with filters

### 7. Tutorial
- Embedded documentation or external link

## 🎨 Theme Customization

### CSS Variables

All theme tokens are defined in `src/styles/variables.css`:

```css
/* Colors */
--color-bg-primary: #0a0e14        /* Deep charcoal */
--color-accent-cyan: #58a6ff       /* Primary actions */
--color-accent-amber: #f0ad4e      /* Warnings */
--color-accent-mint: #3fb950       /* Success */

/* Typography */
--font-family-sans: 'IBM Plex Sans', ...
--font-family-mono: 'IBM Plex Mono', ...

/* Spacing (8px grid) */
--spacing-xs: 4px
--spacing-md: 16px
--spacing-lg: 24px

/* Animations */
--duration-fast: 150ms
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1)
```

### Ant Design Customization

Theme configuration in `src/styles/antd-theme.ts`:
- Dark algorithm enabled
- Monospace font for tables
- Cyan primary color
- Custom shadows and glows

## 📋 Route Map

```
/login                      → Login page (no layout)
/dashboard                  → Dashboard overview
/accounts                   → Account management
/tokens                     → API tokens
/quotas/master              → Master account quota
/quotas/accounts            → Sub-account quotas
/quotas/tokens              → Token quotas
/billing/overview           → Total billing
/billing/accounts           → Account billing
/billing/tokens             → Token billing
/tutorial                   → Help documentation
```

## 🛠️ Development Setup

### Prerequisites

- **Node.js**: 20.19+ or 22.12+ (required by Vite 7)
- **npm**: 8.0+ or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment

The project will run on `http://localhost:5173` by default (Vite's default port).

## ✅ Implementation Status

### ✅ Completed

- [x] Project initialization with Vite + React + TypeScript
- [x] Dependency installation (Ant Design, React Router, Recharts, Axios)
- [x] IBM Plex fonts integration (Google Fonts)
- [x] CSS variables system with Financial Terminal theme
- [x] Ant Design theme customization (dark mode)
- [x] MainLayout component (Sidebar + TopBar + ContentArea)
- [x] React Router configuration with all routes
- [x] Placeholder pages for all modules
- [x] Global styles and animations
- [x] Custom scrollbar styling

### 🚧 In Progress / TODO

- [ ] **Dashboard Page**: Complete with charts and stat cards
- [ ] **Login Page**: Phone number authentication form
- [ ] **Accounts Page**: CRUD functionality with table
- [ ] **Tokens Page**: Token generation and management
- [ ] **Quota Pages**: Quota management UI (3 pages)
- [ ] **Billing Pages**: Billing dashboards (3 pages)
- [ ] **Reusable Components**:
  - [ ] DataTable with enhanced styling
  - [ ] StatCard for metrics
  - [ ] FormModal for create/edit
  - [ ] ConfirmModal for destructive actions
  - [ ] EmptyState component
  - [ ] LoadingSpinner
  - [ ] CopyButton
  - [ ] TokenDisplay (masked)
- [ ] **API Service Layer**:
  - [ ] Axios instance configuration
  - [ ] Service modules (auth, accounts, tokens, quotas, billing)
  - [ ] Error handling interceptors
- [ ] **Mock Data**:
  - [ ] MSW setup for API mocking
  - [ ] Mock datasets for development
- [ ] **State Management**:
  - [ ] Auth context
  - [ ] User profile context
  - [ ] Custom hooks for data fetching
- [ ] **Form Validation**:
  - [ ] Phone number validation
  - [ ] Password strength validation
  - [ ] Quota limit validation
- [ ] **Animations**:
  - [ ] Page transitions
  - [ ] Staggered list animations
  - [ ] Micro-interactions (hover, click)
- [ ] **Error Handling**:
  - [ ] Error boundary component
  - [ ] Toast notifications
  - [ ] Loading/empty/error states for all pages

## 🎯 Key Features to Implement Next

### High Priority

1. **Dashboard Page** (src/pages/Dashboard/index.tsx)
   - Quota overview card with ring chart
   - Usage trend chart (Recharts)
   - Recent activity table
   - Quick action buttons

2. **Login Page** (src/pages/Login/index.tsx)
   - Phone number input with validation
   - Password input with show/hide
   - Remember me checkbox
   - Forgot password link

3. **Reusable Components** (src/components/common/)
   - StatCard for dashboard metrics
   - DataTable for all list views
   - Form modals for CRUD operations

### Medium Priority

4. **API Service Layer** (src/services/)
   - Axios instance with interceptors
   - Authentication service
   - Account/token/quota/billing services

5. **Accounts Page** (src/pages/Accounts/index.tsx)
   - Table with sub-accounts
   - Create/edit modal
   - Delete confirmation with token count check

6. **Tokens Page** (src/pages/Tokens/index.tsx)
   - Token list with masked display
   - Generate token modal
   - Regenerate confirmation
   - Copy to clipboard

### Lower Priority

7. **Quota & Billing Pages**
   - Data visualization
   - Editable quota limits
   - Filtering and date range selection

8. **Animations & Polish**
   - Page load animations
   - Micro-interactions
   - Loading skeletons

## 🎨 Design System Reference

### Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Deep Charcoal | `#0a0e14` | Primary background |
| Panel Gray | `#12181f` | Card/panel background |
| Cyan | `#58a6ff` | Primary actions, links |
| Amber | `#f0ad4e` | Warnings |
| Mint | `#3fb950` | Success states |
| Red | `#f85149` | Errors, destructive actions |

### Typography Scale

| Size | px | Usage |
|------|-----|-------|
| xs | 11px | Labels, meta text |
| sm | 13px | Secondary text |
| base | 14px | Body text |
| lg | 16px | Subheadings |
| xl | 20px | Page headings |
| 2xl | 28px | Section titles |
| 3xl | 36px | Hero text |

### Spacing Scale (8px grid)

```
xs:  4px
sm:  8px
md:  16px
lg:  24px
xl:  32px
2xl: 48px
3xl: 64px
```

## 📝 Data Models

### User Account
```typescript
interface SubAccount {
  id: string
  name: string
  phone: string
  quotaLimit: number
  quotaUsed: number
  tokenCount: number
  status: 'active' | 'disabled'
  createdAt: string
  updatedAt: string
}
```

### API Token
```typescript
interface ApiToken {
  id: string
  name: string
  token: string  // Masked in UI, full value shown once
  accountId: string
  accountName: string
  quotaLimit: number  // 0 = unlimited
  quotaUsed: number
  status: 'active' | 'revoked'
  createdAt: string
  lastUsedAt: string
}
```

### Quota
```typescript
interface Quota {
  accountId: string
  accountName: string
  quotaLimit: number
  quotaUsed: number
  quotaRemaining: number
  status: 'active' | 'exceeded'
}
```

## 🔐 Business Rules

1. **Accounts**:
   - Sub-accounts cannot create other sub-accounts
   - Cannot delete sub-account if `tokenCount > 0`
   - Phone numbers must be unique

2. **Tokens**:
   - Full token value shown ONLY once after generation
   - Regenerating a token revokes the old one
   - Token validation must happen server-side

3. **Quotas**:
   - When sub-account quota exceeded, all tokens under it become unavailable
   - Master account quota is set by admin (read-only for user)
   - Future: Support for daily/hourly limits

## 🚀 Next Steps for Implementation

1. **Set up proper Node.js environment** (v20.19+)
2. **Run the dev server** and verify routing works
3. **Build Dashboard page** with real data visualization
4. **Create reusable components** (DataTable, StatCard, etc.)
5. **Implement API service layer** with mock data
6. **Build out CRUD pages** (Accounts, Tokens)
7. **Add authentication flow**
8. **Polish animations and interactions**
9. **Add comprehensive error handling**
10. **Write tests** (optional but recommended)

## 📚 Documentation

For detailed implementation specs, refer to the original design plan at:
`/Users/jianshen/.claude/plans/sequential-riding-crayon.md`

---

**Built with Claude Code** - A distinctive, production-ready B2B management console that avoids generic AI template aesthetics.
