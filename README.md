# 🤖 AI Decision Flow — Visual AI Workflow Builder

**A visual AI decision workflow system built with Next.js, React Flow, Inngest and Google Gemini.**

A practical full-stack application that allows users to design, connect and execute AI-powered decision workflows through an interactive visual editor.

Each node represents an AI decision step that evaluates an input against a configurable prompt and returns either **YES** or **NO**. Inngest orchestrates the execution of these steps, while React Flow visualizes the workflow structure, connections and execution results.

The application supports conditional branching, execution tracking, workflow persistence, JSON export and visual execution feedback.

---

## 🎯 Project Overview

| Detail                 | Description                                                 |
| ---------------------- | ----------------------------------------------------------- |
| Project                | AI Decision Flow                                            |
| Assignment             | BE-09 — Build an AI Decision Flow with React Flow + Inngest |
| Track                  | Backend AI Engineering                                      |
| Framework              | Next.js                                                     |
| Language               | TypeScript                                                  |
| Frontend               | React + React Flow                                          |
| Workflow orchestration | Inngest                                                     |
| AI integration         | Google Gemini through the OpenAI SDK                        |
| Styling                | Tailwind CSS                                                |
| Workflow storage       | Browser Local Storage                                       |
| Export format          | JSON                                                        |
| Execution model        | Sequential AI decision steps with conditional branching     |

### Project objective

The goal is to build a visual workflow system where AI-powered decisions determine how an input moves through a sequence of connected nodes.

Rather than executing every node in a fixed sequence, the application evaluates each decision and follows the corresponding YES or NO connection.

The workflow follows this general process:

**Design → Connect → Evaluate → Branch → Execute → Visualize**

Each stage has a specific responsibility, separating the visual workflow editor from the backend execution engine.

---

## ✨ Features

- **Visual workflow editor:** Uses React Flow to render an interactive canvas where users can create, move and connect decision nodes.
- **Dynamic node creation:** Allows users to add decision nodes to the workflow canvas.
- **Editable AI prompts:** Each decision node has a configurable name and prompt that determines what the AI evaluates.
- **Conditional branching:** Supports YES and NO connections through separate source handles on each decision node.
- **AI-powered decisions:** Sends node prompts and user input to Google Gemini and expects a YES or NO response.
- **Inngest orchestration:** Executes each AI decision as an individual Inngest step.
- **Dynamic node traversal:** Follows the selected YES or NO edge to determine which node executes next.
- **Execution tracking:** Records the nodes visited and their corresponding AI decisions.
- **Visual execution states:** Updates node styling to distinguish queued, successful and failed execution states.
- **Animated active edges:** Highlights the connection followed by the workflow after a decision is evaluated.
- **Execution logs:** Displays workflow submission, completion and individual node decisions in an execution log panel.
- **Workflow persistence:** Automatically saves nodes and connections in browser Local Storage.
- **Save and load:** Allows users to manually save and restore workflow configurations.
- **JSON export:** Exports the current workflow structure, including nodes and connections, as a JSON file.
- **Error handling and retries:** Handles invalid inputs, failed AI responses and workflow execution errors. Inngest is configured with retries for workflow execution.
- **Interactive workflow overview:** Displays the current number of decision nodes and connections.

---

## 🛠️ Technology Stack

| Technology                   | Purpose                                                     |
| ---------------------------- | ----------------------------------------------------------- |
| Next.js                      | Application framework and backend API routes                |
| React                        | Building the interactive user interface                     |
| TypeScript                   | Type safety and application logic                           |
| React Flow (`@xyflow/react`) | Visual workflow canvas, nodes and connections               |
| Inngest                      | Workflow orchestration, durable execution steps and retries |
| Google Gemini                | Evaluating decision prompts and returning YES/NO responses  |
| OpenAI SDK                   | Communicating with Gemini through its OpenAI-compatible API |
| Tailwind CSS                 | Styling and responsive interface components                 |
| Lucide React                 | Icon library                                                |
| Browser Local Storage        | Saving and restoring workflow configurations                |
| JSON                         | Exporting workflow configurations                           |

---

## 📂 Project Structure

```text
ai-decision-flow/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   ├── decide/
│   │   │   │   └── route.ts
│   │   │   │
│   │   │   ├── inngest/
│   │   │   │   └── route.ts
│   │   │   │
│   │   │   └── workflow/
│   │   │       ├── route.ts
│   │   │       └── result/
│   │   │           └── route.ts
│   │   │
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   ├── decision-flow.tsx
│   │   └── ui/
│   │       └── button.tsx
│   │
│   ├── inngest/
│   │   ├── client.ts
│   │   └── functions.ts
│   │
│   └── lib/
│       └── utils.ts
│
├── .gitignore
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── README.md
├── tailwind.config.ts
└── tsconfig.json
```

**Directory descriptions:**

- `src/app/` — Contains the Next.js application pages, layout and global styling.
- `src/app/api/decide/` — Provides an API endpoint for AI decision evaluation.
- `src/app/api/inngest/` — Exposes the Inngest functions to the Inngest development server.
- `src/app/api/workflow/` — Receives workflow submissions and handles execution-result retrieval.
- `src/components/` — Contains the visual decision workflow editor.
- `src/inngest/` — Defines the Inngest client and workflow execution function.
- `src/lib/` — Contains shared application utilities.
- `.env.local` — Stores local environment variables and API credentials. This file is excluded from Git.

---

## ⚙️ Installation and Setup

### Prerequisites

Before running the application, make sure you have:

- Node.js and npm installed.
- A Google Gemini API key.
- Git installed.
- An internet connection for AI requests and package installation.

### 1. Clone the repository

```bash
git clone https://github.com/DataCrafter20/ai-decision-flow.git

cd ai-decision-flow
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root.

Add the following configuration:

```env
GEMINI_API_KEY=your_gemini_api_key
INNGEST_DEV=1
```

Replace `your_gemini_api_key` with your own Google Gemini API key.

**Important:** Never commit `.env.local` or expose your API key in source code.

### 4. Start the Next.js application

```bash
npm run dev -- --webpack
```

The application will be available at:

[http://localhost:3000](http://localhost:3000)

### 5. Start the Inngest development server

Open a second terminal in the project directory and run:

```bash
npx --ignore-scripts=false inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

The Inngest development dashboard will be available at:

[http://localhost:8288](http://localhost:8288)

The dashboard can be used to inspect registered functions, workflow runs, execution steps and their results.

---

## 🧠 How the Workflow Engine Works

The application separates the visual workflow editor from the backend execution process.

### 1. Create the workflow

The user creates decision nodes on the React Flow canvas.

Each node contains:

- A unique node ID.
- A node name.
- An AI decision prompt.
- A visual position.
- An execution status.

The graph is maintained locally through React Flow's node and edge state.

### 2. Connect decision nodes

Each decision node has three connection handles:

- A blue target handle for incoming connections.
- A green YES source handle.
- A red NO source handle.

Connections are represented as edges containing a source node, target node and source handle.

The source handle determines which AI decision activates the connection.

### 3. Submit the workflow

When the user clicks **Run workflow**, the frontend submits the graph, test input and starting node to the workflow API endpoint.

The backend validates the submission and sends a workflow execution event to Inngest.

### 4. Execute AI decision steps

Inngest receives the workflow event and begins traversing the graph.

For each visited node, the workflow:

1. Retrieves the node's configured prompt.
2. Sends the prompt and user input to Google Gemini.
3. Requests a response containing only YES or NO.
4. Validates the returned decision.
5. Records the result.
6. Uses the decision to determine the next node.

Each AI evaluation is executed inside an individual Inngest `step.run()` operation.

### 5. Follow the selected branch

The workflow searches for an outgoing edge whose source handle matches the AI decision.

For example:

```text
                  ┌─────────────────────┐
                  │   Support Request?  │
                  └──────────┬──────────┘
                             │
                    AI evaluates input
                             │
                 ┌───────────┴───────────┐
                 │                       │
                YES                     NO
                 │                       │
                 ▼                       ▼
        ┌────────────────┐      ┌────────────────┐
        │  Support Node  │      │   Sales Node   │
        └────────────────┘      └────────────────┘
```

If the decision is YES, execution follows the YES connection.

If the decision is NO, execution follows the NO connection.

The workflow continues until no matching outgoing connection exists.

A visited-node check prevents cyclic workflows from executing indefinitely.

### 6. Return and visualize results

After execution, the Inngest function publishes its results to the application's workflow-result endpoint.

The frontend polls for completion and updates:

- The status of executed nodes.
- The YES/NO decision displayed on each node.
- The active workflow connections.
- The execution logs.
- The total number of executed decision nodes.

This allows the user to observe the decisions made by the AI and the path followed through the workflow.

---

## 🔄 Example Workflow

Consider a customer message classification workflow.

**Starting decision:**

```text
Does this message contain a customer support request?
```

**Input:**

```text
My account has been locked and I cannot log in.
```

**Expected AI decision:**

```text
YES
```

The workflow follows the YES connection to the Support Node.

For a different input:

```text
I would like to know more about your pricing plans.
```

The expected decision is:

```text
NO
```

The workflow follows the NO connection to the Sales Node, provided that connection exists.

This demonstrates how AI responses control the execution path rather than simply producing independent classifications.

---

## 📊 Workflow Data and Execution

The workflow is represented using React Flow nodes and edges.

### Decision node structure

Each decision node contains information such as:

| Property      | Description                         |
| ------------- | ----------------------------------- |
| `id`          | Unique identifier for the node      |
| `type`        | Node type, configured as a decision |
| `position`    | Node position on the visual canvas  |
| `data.label`  | Display name of the decision        |
| `data.prompt` | Prompt sent to the AI               |
| `data.status` | Current execution status            |
| `data.result` | AI decision returned for the node   |

### Edge structure

Each edge represents a conditional connection between two nodes.

| Property       | Description                 |
| -------------- | --------------------------- |
| `id`           | Unique edge identifier      |
| `source`       | Starting node ID            |
| `target`       | Destination node ID         |
| `sourceHandle` | YES or NO branch identifier |

### Execution result structure

The Inngest workflow returns a structured result containing:

| Field           | Description                                    |
| --------------- | ---------------------------------------------- |
| `success`       | Indicates whether workflow execution completed |
| `executedCount` | Number of decision nodes executed              |
| `results`       | List of executed nodes and their decisions     |
| `nodeId`        | Identifier of the executed node                |
| `label`         | Name of the executed node                      |
| `decision`      | YES or NO result                               |

---

## 💾 Workflow Persistence and Export

The application provides several ways to manage workflow configurations.

### Automatic persistence

Workflow nodes and edges are automatically saved in browser Local Storage whenever the graph changes.

When the application is reopened in the same browser, the previously saved workflow is restored.

### Manual save and load

The Save button stores the current workflow configuration.

The Load button restores the saved nodes and connections.

### JSON export

The Export JSON button downloads the current workflow configuration as:

```text
ai-decision-workflow.json
```

The exported file contains:

- Workflow name.
- Export timestamp.
- Decision nodes.
- Node data and positions.
- Connections and branch information.

This provides a portable representation of the workflow configuration.

---

## 🧪 Testing and Verification

The application was tested locally to verify the frontend, AI integration, workflow orchestration and additional usability features.

### Visual editor verification

The following functionality was tested:

- Creating multiple decision nodes.
- Selecting nodes and editing their names.
- Updating AI prompts.
- Connecting YES and NO handles.
- Displaying connections on the React Flow canvas.
- Updating the workflow overview with node and connection counts.

### AI decision verification

The Gemini integration was tested using different inputs.

| Test input                                      | Expected result | Observed result |
| ----------------------------------------------- | --------------- | --------------- |
| My account has been locked and I cannot log in. | YES             | YES             |
| What is the weather like today?                 | NO              | NO              |

The model returned valid YES/NO decisions for both test cases.

### Inngest execution verification

The Inngest development server successfully registered the workflow function.

The execution was verified through the Inngest dashboard, including:

- Workflow event reception.
- Individual AI evaluation steps.
- Execution completion.
- Returned decision results.

### Conditional branching verification

The workflow was tested with multiple decision nodes and separate YES and NO connections.

Both connections appeared correctly on the canvas, and the application displayed the completed decisions on the nodes and in the execution logs.

### Persistence and export verification

The following features were also tested:

| Feature                             | Verification |
| ----------------------------------- | ------------ |
| Automatic Local Storage persistence | Passed       |
| Manual workflow save                | Passed       |
| Manual workflow load                | Passed       |
| JSON workflow export                | Passed       |
| Node and connection restoration     | Passed       |

---

## 🛡️ Error Handling and Reliability

The application includes several mechanisms to make workflow execution more reliable.

- **Input validation:** Rejects incomplete workflow submissions and empty test inputs.
- **AI response validation:** Checks that Gemini returns a valid YES or NO decision.
- **Execution retries:** Configures Inngest with two retries for failed workflow executions.
- **Cycle detection:** Prevents a workflow from repeatedly visiting the same node.
- **Node validation:** Checks that the requested starting node and traversed nodes exist.
- **API error handling:** Returns structured errors when workflow submission or result retrieval fails.
- **Execution feedback:** Displays failure states and error messages in the interface.

---

## ⚠️ Limitations

- The application currently uses Google Gemini through its OpenAI-compatible API rather than the OpenAI model API.
- Workflow configurations are stored in browser Local Storage and are not synchronized across devices.
- JSON export is implemented, but importing exported JSON files is not currently supported.
- The workflow-result endpoint uses in-memory storage for the local development implementation. A production deployment would require persistent shared storage.
- The application is designed around sequential decision execution rather than parallel execution of independent branches.
- The Inngest development server is used for local workflow execution and inspection.
- A workflow ends when the current decision has no matching outgoing connection.

---

## 🚀 Future Improvements

Possible extensions include:

- Implementing JSON import with workflow validation.
- Introducing persistent database storage for workflow configurations and execution history.
- Adding authentication and user-specific workflows.
- Supporting parallel execution of independent decision branches.
- Adding workflow versioning and execution history.
- Implementing node-level retry controls.
- Adding more node types, such as AI generation, data transformation and API request nodes.
- Introducing a production deployment with persistent result storage.
- Improving execution monitoring with detailed timing and performance metrics.

---

## 🔗 Repository

GitHub: [DataCrafter20/ai-decision-flow](https://github.com/DataCrafter20/ai-decision-flow)

---

## 👨‍💻 Author

**DataCrafter20**

Computer Science and Information Systems student at Rhodes University.

GitHub: [@DataCrafter20](https://github.com/DataCrafter20)

---

*Built as part of the FlyRank AI Backend Engineering internship — BE-09: Build an AI Decision Flow with React Flow + Inngest.*
