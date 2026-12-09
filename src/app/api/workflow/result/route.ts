
import { NextResponse } from "next/server";

type WorkflowResult = {
  success: boolean;
  executedCount: number;
  results: Array<{
    nodeId: string;
    label: string;
    decision: "YES" | "NO";
  }>;
};

const globalForResults = globalThis as typeof globalThis & {
  workflowResults?: Map<string, WorkflowResult>;
};

const workflowResults =
  globalForResults.workflowResults ??
  (globalForResults.workflowResults = new Map());

export async function POST(request: Request) {
  try {
    const { executionId, result } = await request.json();

    if (
      typeof executionId !== "string" ||
      !result ||
      typeof result.success !== "boolean" ||
      !Array.isArray(result.results)
    ) {
      return NextResponse.json(
        { error: "Invalid workflow result." },
        { status: 400 }
      );
    }

    workflowResults.set(executionId, result as WorkflowResult);

    return NextResponse.json({
      success: true,
      message: "Workflow result received.",
    });
  } catch (error) {
    console.error("Workflow result error:", error);

    return NextResponse.json(
      { error: "Could not store workflow result." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const executionId = searchParams.get("id");

  if (!executionId) {
    return NextResponse.json(
      { error: "Execution ID is required." },
      { status: 400 }
    );
  }

  const result = workflowResults.get(executionId);

  if (!result) {
    return NextResponse.json({
      status: "pending",
    });
  }

  return NextResponse.json({
    status: "completed",
    result,
  });
}
