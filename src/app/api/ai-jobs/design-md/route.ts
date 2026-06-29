import { NextResponse } from "next/server";
import { createDesignMdJob } from "@/lib/db/ai-jobs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { toolId?: string };

    if (!body.toolId) {
      return NextResponse.json({ error: "toolId is required" }, { status: 400 });
    }

    const job = await createDesignMdJob(body.toolId);

    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Nao foi possivel criar o job.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
