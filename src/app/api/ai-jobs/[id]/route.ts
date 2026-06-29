import { NextResponse } from "next/server";
import { getJobById } from "@/lib/db/ai-jobs";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const job = await getJobById(id);

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json(job);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Nao foi possivel buscar o job.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
