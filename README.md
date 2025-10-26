# Parcel Projects Manager

A modern Next.js frontend application for managing parcel projects with address, zoning code, and zone type information.

## Features

- 🤖 **AI Chat Interface**: Natural language queries powered by OpenAI
- 📝 **Manual Manager**: Full CRUD operations with form-based interface
- 🔍 **Advanced Search & Filter**: Search by address, zoning code, zone type, and more
- 📊 **100 Sample Projects**: Pre-loaded mock data for testing
- ⚡ **Fast & Reliable**: Built with Next.js 16 and React 19
- 🎨 **Modern UI**: Clean design with Tailwind CSS and shadcn/ui

## Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui components
- OpenAI API (optional)

## Getting Started

### Prerequisites

- Node.js 18+
- npm, pnpm, or yarn

### Installation

1. **Clone and install dependencies:**
\`\`\`bash
npm install
\`\`\`

2. **Set up environment variables (optional):**
\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Edit `.env.local` and add your OpenAI API key for AI chat functionality:
\`\`\`
OPENAI_API_KEY=your_openai_api_key_here
\`\`\`

Note: The app works without an API key, but AI chat responses will be limited.

3. **Start the development server:**
\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

### Chat Interface

The AI assistant can help you with:
- Understanding zoning regulations
- Searching for specific projects
- Getting information about parcel data
- General questions about the system

Example questions:
- "How many projects are in the system?"
- "What zoning codes are available?"
- "Tell me about commercial zoning"

### Manual Manager

Use the Projects Manager to:
- **Create** new projects with detailed information
- **View** all 100 sample projects in a table
- **Search** by name, address, city, parcel number, or zoning code
- **Filter** by zone type (Commercial, Residential, Industrial, etc.)
- **Filter** by zoning code (C1, C2, R1, R2, etc.)
- **Edit** existing project details
- **Delete** projects you no longer need

## Project Structure

\`\`\`
├── app/                      # Next.js app directory
│   ├── api/chat/            # Chat API route handler
│   ├── globals.css          # Global styles
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page with tabs
├── components/              # React components
│   ├── chat-interface.tsx   # AI chat component
│   ├── projects-manager.tsx # CRUD manager component
│   ├── theme-provider.tsx   # Theme context
│   └── ui/                  # shadcn/ui components
├── lib/                     # Utilities
│   ├── mock-data.ts         # 100 sample projects
│   └── utils.ts             # Helper functions
└── hooks/                   # Custom React hooks
    └── use-toast.ts         # Toast notifications
\`\`\`

## Data Structure

Each project contains:
- **Project Name**: Descriptive name
- **Address**: Street address
- **City, State, Postal Code**: Location details
- **Parcel Number**: Unique parcel identifier
- **Zoning Code**: e.g., C1, C2, R1, R2, M1, M2
- **Zone Type**: Commercial, Residential, Industrial, Mixed Use, Open Space
- **Notes**: Additional information
- **Timestamps**: Created and updated dates

## Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## License

MIT
# parcel-frontend
