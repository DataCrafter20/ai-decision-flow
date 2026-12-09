
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { inngest } from "@/inngest/client";

export async function POST(request: Request) {
  try {
    const { nodes, edges, input, startNodeId } = await request.json();

    if (
      !Array.isArray(nodes) ||
      !Array.isArray(edges) ||
      typeof input !== "string" ||
      !input.trim() ||
      typeof startNodeId !== "string" ||
      !nodes.some((node: any) => node.id === startNodeId)
    ) {
      return NextResponse.json(
        { error: "Invalid workflow submission." },
        { status: 400 }
      );
    }

    const executionId = randomUUID();

    const event = await inngest.send({
      name: "decision/workflow.execute",
      data: {
        executionId,
        nodes: nodes.map((node: any) => ({
          id: node.id,
          data: {
            label: node.data?.label ?? node.id,
            prompt: node.data?.prompt ?? "",
          },
        })),
        edges: edges.map((edge: any) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          sourceHandle: edge.sourceHandle,
        })),
        input,
        startNodeId,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Workflow submitted to Inngest.",
      executionId,
      eventIds: event.ids,
    });
  } catch (error) {
    console.error("Workflow submission error:", error);

    return NextResponse.json(
      { error: "Could not submit workflow to Inngest." },
      { status: 500 }
    );
  }
}
