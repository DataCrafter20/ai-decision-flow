# AI Decision Flow

An AI-powered visual decision workflow builder built with Next.js, React Flow, Inngest, and Google Gemini.

The application allows users to create decision nodes, connect them using YES/NO branches, and execute AI-powered workflows.

## Features

- **Visual workflow builder:** Create, move, and connect decision nodes using React Flow.
- **AI decision engine:** Uses Google Gemini to evaluate prompts and return YES or NO.
- **Conditional branching:** Routes execution through YES and NO connections.
- **Durable workflow execution:** Uses Inngest to execute decision steps with retries.
- **Execution feedback:** Displays completed decisions on nodes and in the execution logs.
- **Workflow persistence:** Automatically saves workflows in browser local storage.
- **Save and load:** Manually save and restore workflow configurations.
- **JSON export:** Export workflow nodes and connections as a JSON file.
- **Interactive interface:** Includes node editing, workflow controls, and execution status indicators.

## Technology Stack

- Next.js
- React
- TypeScript
- React Flow (`@xyflow/react`)
- Inngest
- Google Gemini
- OpenAI SDK
- Tailwind CSS
- Lucide React

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ai-decision-flow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
INNGEST_DEV=1
```

Never commit your actual API key.

### 4. Start the Next.js application

```bash
npm run dev -- --webpack
```

The application runs at:

http://localhost:3000

### 5. Start the Inngest development server

Open a second terminal in the project directory and run:

```bash
npx --ignore-scripts=false inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

The Inngest dashboard is available at:

http://localhost:8288

## How to Use

1. Open the application in your browser.
2. Add decision nodes to the workflow canvas.
3. Select a node and edit its name and AI prompt.
4. Connect the green YES handle or red NO handle to another node's blue target handle.
5. Enter text in the test input area.
6. Click **Run workflow**.
7. Observe the AI decisions, execution logs, and highlighted paths.
8. Use Save, Load, or Export JSON to manage your workflow.

## Example Workflow

A sample decision workflow evaluates whether a message is a customer support request.

**Input:**

"My account has been locked and I cannot log in."

**Decision prompt:**

"Does this message contain a customer support request?"

**Expected decision:**

YES

The workflow can then follow the corresponding YES connection to the next decision node.

## Project Structure

```text
ai-decision-flow/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── decide/
│   │   │   ├── inngest/
│   │   │   └── workflow/
│   │   │       └── result/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── decision-flow.tsx
│   └── inngest/
│       ├── client.ts
│       └── functions.ts
├── .env.local
├── package.json
└── README.md
```

## Notes

- The application uses browser local storage for workflow persistence.
- Inngest handles workflow execution and individual decision steps.
- The result handoff currently uses in-memory storage for the local development implementation. A production deployment would need persistent shared result storage.
- The Gemini API key must be configured before running AI decisions.

## Author

DataCrafter20

Built as part of the FlyRank AI Backend Engineering internship assignment.