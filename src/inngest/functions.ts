
import { inngest } from "./client";
import OpenAI from "openai";

type DecisionNode = {
  id: string;
  data: {
    label?: string;
    prompt?: string;
  };
};

type DecisionEdge = {
  id?: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
};

type WorkflowEvent = {
  executionId: string;
  nodes: DecisionNode[];
  edges: DecisionEdge[];
  input: string;
  startNodeId: string;
};

const gemini = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
  maxRetries: 2,
  timeout: 30000,
});

export const executeDecisionWorkflow = inngest.createFunction(
  {
    id: "execute-ai-decision-workflow",
    retries: 2,
    triggers: { event: "decision/workflow.execute" },
  },
  async ({ event, step }) => {
    const payload = event.data as WorkflowEvent;

    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is missing.");
    }

    if (
      !payload.executionId ||
      !payload.nodes?.length ||
      !payload.input?.trim() ||
      !payload.startNodeId
    ) {
      throw new Error("The workflow payload is incomplete.");
    }

    const visited = new Set<string>();

    const results: Array<{
      nodeId: string;
      label: string;
      decision: "YES" | "NO";
    }> = [];

    let currentNodeId: string | undefined = payload.startNodeId;

    while (currentNodeId) {
      if (visited.has(currentNodeId)) {
        throw new Error(`Cycle detected at node ${currentNodeId}.`);
      }

      visited.add(currentNodeId);

      const node = payload.nodes.find(
        (item) => item.id === currentNodeId
      );

      if (!node) {
        throw new Error(`Node ${currentNodeId} was not found.`);
      }

      const decision = await step.run(
        `evaluate-${node.id}`,
        async () => {
          const completion = await gemini.chat.completions.create({
            model: "gemini-3.5-flash-lite",
            messages: [
              {
                role: "system",
                content:
                  "You are an AI decision engine. Evaluate the input against the decision prompt. Return exactly one word: YES or NO. Do not explain.",
              },
              {
                role: "user",
                content: `Decision prompt: ${
                  node.data.prompt ??
                  node.data.label ??
                  "Evaluate this input"
                }\n\nInput: ${payload.input}`,
              },
            ],
            max_tokens: 10,
          });

          const answer = completion.choices[0]?.message?.content
            ?.trim()
            .toUpperCase();

          const result = answer?.match(/\b(YES|NO)\b/)?.[0];

          if (result !== "YES" && result !== "NO") {
            throw new Error("Gemini returned an invalid decision.");
          }

          return result as "YES" | "NO";
        }
      );

      results.push({
        nodeId: node.id,
        label: node.data.label ?? node.id,
        decision,
      });

      const nextEdge = payload.edges.find(
        (edge) =>
          edge.source === node.id &&
          edge.sourceHandle?.toLowerCase() === decision.toLowerCase()
      );

      currentNodeId = nextEdge?.target;
    }

    const workflowResult = {
      success: true,
      executedCount: results.length,
      results,
    };

    await step.run("publish-workflow-results", async () => {
      const appUrl =
        process.env.APP_URL || "http://localhost:3000";

      const response = await fetch(
        `${appUrl}/api/workflow/result`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            executionId: payload.executionId,
            result: workflowResult,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Could not send results back to the application.");
      }

      return { published: true };
    });

    return workflowResult;
  }
);
