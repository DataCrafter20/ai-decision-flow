
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  MarkerType,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

type DecisionNodeData = {
  label: string;
  prompt: string;
  result?: string;
  status?: "idle" | "running" | "success" | "error" | "queued";
};

const STORAGE_KEY = "ai-decision-flow-workflow";

function DecisionNode({ data }: { data: DecisionNodeData }) {
  const borderColor =
    data.status === "running"
      ? "border-amber-500 ring-4 ring-amber-100"
      : data.status === "success"
      ? "border-green-500"
      : data.status === "error"
      ? "border-red-500"
      : data.status === "queued"
      ? "border-purple-500"
      : "border-blue-500";

  return (
    <div
      className={`relative min-w-60 rounded-xl border-2 bg-white p-4 shadow-lg transition-all duration-300 ${borderColor}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-4 !w-4 !border-2 !border-white !bg-blue-600"
      />

      <div className="text-xs font-semibold uppercase tracking-wide text-blue-600">
        AI Decision
      </div>

      <div className="mt-2 font-bold text-slate-800">
        {data.label}
      </div>

      <div className="mt-3 text-xs text-slate-500">
        {data.status === "running" && "Evaluating..."}
        {data.status === "success" && `Result: ${data.result}`}
        {data.status === "error" && "Execution failed"}
        {data.status === "queued" && "Waiting for Inngest..."}
        {(!data.status || data.status === "idle") && "Waiting to execute"}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        className="!h-4 !w-4 !border-2 !border-white"
        style={{
          left: "30%",
          bottom: -8,
          background: "#16a34a",
        }}
      />

      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        className="!h-4 !w-4 !border-2 !border-white"
        style={{
          left: "70%",
          bottom: -8,
          background: "#dc2626",
        }}
      />

      <div className="mt-5 flex justify-between text-xs font-bold">
        <span className="text-green-600">YES ●</span>
        <span className="text-red-600">● NO</span>
      </div>
    </div>
  );
}

const nodeTypes = {
  decision: DecisionNode,
};

const initialNodes: Node<DecisionNodeData>[] = [
  {
    id: "1",
    type: "decision",
    position: { x: 250, y: 150 },
    data: {
      label: "Support Request?",
      prompt: "Does this message contain a customer support request?",
      status: "idle",
    },
  },
];

const initialEdges: Edge[] = [];

export default function DecisionFlow() {
  const [nodes, setNodes, onNodesChange] =
    useNodesState(initialNodes);

  const [edges, setEdges, onEdgesChange] =
    useEdgesState(initialEdges);

  const [selectedNode, setSelectedNode] = useState("1");
  const [input, setInput] = useState(
    "My account has been locked and I cannot log in."
  );

  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const [logs, setLogs] = useState<string[]>([
    "Workflow initialized.",
    "Gemini decision engine ready.",
    "Inngest workflow engine connected.",
    "Connect green YES and red NO handles to build your workflow.",
  ]);

  const activeNode = nodes.find(
    (node) => node.id === selectedNode
  );

  // Load the previously saved workflow when the app opens.
  useEffect(() => {
    try {
      const savedWorkflow = localStorage.getItem(STORAGE_KEY);

      if (savedWorkflow) {
        const parsed = JSON.parse(savedWorkflow);

        if (
          Array.isArray(parsed.nodes) &&
          Array.isArray(parsed.edges)
        ) {
          setNodes(parsed.nodes);
          setEdges(parsed.edges);

          if (parsed.nodes.length > 0) {
            setSelectedNode(parsed.nodes[0].id);
          }
        }
      }
    } catch (error) {
      console.error("Could not load saved workflow:", error);
    }

    setHydrated(true);
  }, [setNodes, setEdges]);

  // Automatically save changes to nodes and connections.
  useEffect(() => {
    if (!hydrated) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nodes, edges })
      );
    } catch (error) {
      console.error("Could not save workflow:", error);
    }
  }, [nodes, edges, hydrated]);

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!connection.sourceHandle) return;

      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            id: `${connection.source}-${connection.sourceHandle}-${connection.target}`,
            type: "smoothstep",
            label: connection.sourceHandle.toUpperCase(),
            animated: true,
            style: {
              stroke:
                connection.sourceHandle === "yes"
                  ? "#16a34a"
                  : "#dc2626",
              strokeWidth: 2.5,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
            },
          },
          currentEdges
        )
      );

      setLogs((currentLogs) => [
        ...currentLogs,
        `Connected ${connection.sourceHandle.toUpperCase()} from ${connection.source} to ${connection.target}.`,
      ]);
    },
    [setEdges]
  );

  function addDecisionNode() {
    const id = String(Date.now());

    const newNode: Node<DecisionNodeData> = {
      id,
      type: "decision",
      position: {
        x: 250 + nodes.length * 70,
        y: 350 + nodes.length * 50,
      },
      data: {
        label: `Decision ${nodes.length + 1}`,
        prompt: "Does the input meet this condition?",
        status: "idle",
      },
    };

    setNodes((currentNodes) => [...currentNodes, newNode]);
    setSelectedNode(id);

    setLogs((currentLogs) => [
      ...currentLogs,
      `Added ${newNode.data.label}.`,
    ]);
  }

  function updateSelectedNode(
    field: "label" | "prompt",
    value: string
  ) {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === selectedNode
          ? {
              ...node,
              data: {
                ...(node.data as DecisionNodeData),
                [field]: value,
              },
            }
          : node
      )
    );
  }

  function saveWorkflow() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ nodes, edges })
      );

      setLogs((currentLogs) => [
        ...currentLogs,
        "Workflow saved successfully in this browser.",
      ]);
    } catch (error) {
      setLogs((currentLogs) => [
        ...currentLogs,
        "Could not save workflow. Browser storage may be full.",
      ]);
    }
  }

  function loadWorkflow() {
    try {
      const savedWorkflow = localStorage.getItem(STORAGE_KEY);

      if (!savedWorkflow) {
        setLogs((currentLogs) => [
          ...currentLogs,
          "No saved workflow was found.",
        ]);
        return;
      }

      const parsed = JSON.parse(savedWorkflow);

      if (
        !Array.isArray(parsed.nodes) ||
        !Array.isArray(parsed.edges)
      ) {
        throw new Error("Invalid saved workflow.");
      }

      setNodes(parsed.nodes);
      setEdges(parsed.edges);

      if (parsed.nodes.length > 0) {
        setSelectedNode(parsed.nodes[0].id);
      }

      setLogs((currentLogs) => [
        ...currentLogs,
        "Saved workflow loaded successfully.",
      ]);
    } catch (error) {
      setLogs((currentLogs) => [
        ...currentLogs,
        "Could not load the saved workflow.",
      ]);
    }
  }

  function exportWorkflow() {
    const workflowData = {
      name: "AI Decision Flow",
      exportedAt: new Date().toISOString(),
      nodes,
      edges,
    };

    const file = new Blob(
      [JSON.stringify(workflowData, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ai-decision-workflow.json";
    link.click();

    URL.revokeObjectURL(url);

    setLogs((currentLogs) => [
      ...currentLogs,
      "Workflow exported as JSON.",
    ]);
  }

  async function runDecision() {
    if (!activeNode || !input.trim() || loading) return;

    if (edges.length === 0 && nodes.length > 1) {
      setLogs((currentLogs) => [
        ...currentLogs,
        "Please connect your decision nodes before running the workflow.",
      ]);
      return;
    }

    const startNodeId = nodes[0]?.id;

    if (!startNodeId) return;

    setLoading(true);

    setNodes((currentNodes) =>
      currentNodes.map((node) => ({
        ...node,
        data: {
          ...(node.data as DecisionNodeData),
          status: "queued",
          result: undefined,
        },
      }))
    );

    setEdges((currentEdges) =>
      currentEdges.map((edge) => ({
        ...edge,
        animated: false,
        style: {
          stroke: "#cbd5e1",
          strokeWidth: 1.5,
        },
      }))
    );

    setLogs((currentLogs) => [
      ...currentLogs,
      "Submitting workflow to Inngest...",
    ]);

    try {
      const response = await fetch("/api/workflow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nodes,
          edges,
          input,
          startNodeId,
        }),
      });

      const submission = await response.json();

      if (!response.ok) {
        throw new Error(
          submission.error || "Workflow submission failed."
        );
      }

      setLogs((currentLogs) => [
        ...currentLogs,
        "Inngest accepted the workflow.",
        "Waiting for the AI decisions...",
      ]);

      let completed = false;

      for (let attempt = 0; attempt < 90; attempt++) {
        await new Promise((resolve) =>
          setTimeout(resolve, 1000)
        );

        const resultResponse = await fetch(
          `/api/workflow/result?id=${encodeURIComponent(
            submission.executionId
          )}`,
          { cache: "no-store" }
        );

        if (!resultResponse.ok) {
          throw new Error("Could not retrieve workflow results.");
        }

        const resultData = await resultResponse.json();

        if (resultData.status === "completed") {
          const workflowResult = resultData.result;

          const executedResults = workflowResult.results as Array<{
            nodeId: string;
            label: string;
            decision: "YES" | "NO";
          }>;

          const resultMap = new Map(
            executedResults.map((item) => [item.nodeId, item])
          );

          setNodes((currentNodes) =>
            currentNodes.map((node) => {
              const nodeResult = resultMap.get(node.id);

              return {
                ...node,
                data: {
                  ...(node.data as DecisionNodeData),
                  status: nodeResult ? "success" : "idle",
                  result: nodeResult?.decision,
                },
              };
            })
          );

          setEdges((currentEdges) =>
            currentEdges.map((edge) => {
              const sourceResult = resultMap.get(edge.source);

              const followed = Boolean(
                sourceResult &&
                  edge.sourceHandle ===
                    sourceResult.decision.toLowerCase()
              );

              const branchColor =
                sourceResult?.decision === "YES"
                  ? "#16a34a"
                  : "#dc2626";

              return {
                ...edge,
                animated: followed,
                style: {
                  stroke: followed ? branchColor : "#cbd5e1",
                  strokeWidth: followed ? 3 : 1.5,
                },
              };
            })
          );

          setLogs((currentLogs) => [
            ...currentLogs,
            `Workflow completed. ${workflowResult.executedCount} decision node(s) executed.`,
            ...executedResults.map(
              (item) => `${item.label}: ${item.decision}`
            ),
          ]);

          completed = true;
          break;
        }
      }

      if (!completed) {
        setLogs((currentLogs) => [
          ...currentLogs,
          "The workflow is still processing. Check the Inngest Runs dashboard.",
        ]);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown workflow error.";

      setNodes((currentNodes) =>
        currentNodes.map((node) => ({
          ...node,
          data: {
            ...(node.data as DecisionNodeData),
            status: "error",
          },
        }))
      );

      setLogs((currentLogs) => [
        ...currentLogs,
        `Workflow error: ${message}`,
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            AI Decision Flow
          </h1>

          <p className="text-sm text-slate-500">
            Build and execute AI-powered decision workflows
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={saveWorkflow}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Save
          </button>

          <button
            onClick={loadWorkflow}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Load
          </button>

          <button
            onClick={exportWorkflow}
            disabled={loading}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Export JSON
          </button>

          <button
            onClick={addDecisionNode}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            + Add decision
          </button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1">
        <section className="relative flex-1">
          <div className="absolute left-4 top-4 z-10 rounded-lg border bg-white/95 px-3 py-2 text-xs text-slate-600 shadow-sm">
            Drag green YES or red NO handles to another node's blue top handle.
          </div>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={(_, node) => setSelectedNode(node.id)}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={{
              type: "smoothstep",
              markerEnd: {
                type: MarkerType.ArrowClosed,
              },
            }}
            connectionLineStyle={{
              stroke: "#2563eb",
              strokeWidth: 2,
            }}
            fitView
          >
            <Background />
            <Controls />
            <MiniMap />
          </ReactFlow>
        </section>

        <aside className="w-80 shrink-0 overflow-y-auto border-l bg-white p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Node settings
          </h2>

          {activeNode ? (
            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Node name
                </label>

                <input
                  value={(activeNode.data as DecisionNodeData).label}
                  onChange={(event) =>
                    updateSelectedNode("label", event.target.value)
                  }
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  AI prompt
                </label>

                <textarea
                  rows={4}
                  value={(activeNode.data as DecisionNodeData).prompt}
                  onChange={(event) =>
                    updateSelectedNode("prompt", event.target.value)
                  }
                  className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />

                <p className="mt-1 text-xs text-slate-500">
                  The AI evaluates this prompt and returns YES or NO.
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">
              Select a node to edit its details.
            </p>
          )}

          <div className="mt-7 border-t pt-5">
            <h2 className="text-lg font-bold text-slate-900">
              Test input
            </h2>

            <textarea
              rows={5}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Enter a message for the AI to evaluate..."
              className="mt-3 w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={runDecision}
              disabled={loading || !activeNode || !input.trim()}
              className="mt-3 w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Executing workflow..." : "▶ Run workflow"}
            </button>
          </div>

          <div className="mt-7 border-t pt-5">
            <h2 className="text-lg font-bold text-slate-900">
              Execution logs
            </h2>

            <div className="mt-3 space-y-2">
              {logs.map((log, index) => (
                <div
                  key={index}
                  className="rounded-md bg-slate-100 p-2 text-xs text-slate-600"
                >
                  {log}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-7 border-t pt-5">
            <h2 className="text-lg font-bold text-slate-900">
              Workflow overview
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Decision nodes: {nodes.length}
            </p>

            <p className="mt-1 text-sm text-slate-600">
              Connections: {edges.length}
            </p>

            <p className="mt-2 text-xs text-green-600">
              Changes are automatically saved in this browser.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
