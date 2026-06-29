export function createJobRepository(client) {
    return {
        async listPendingDesignJobs() {
            const { data, error } = await client
                .from("ai_jobs")
                .select("*")
                .eq("status", "pending")
                .eq("type", "generate_design_md")
                .order("created_at", { ascending: true });
            if (error) {
                throw error;
            }
            return (data ?? []);
        },
        async markProcessing(jobId, jobDir) {
            const { data, error } = await client
                .from("ai_jobs")
                .update({
                status: "processing",
                started_at: new Date().toISOString(),
                local_job_path: jobDir,
            })
                .eq("id", jobId)
                .select("*")
                .single();
            if (error) {
                throw error;
            }
            return data;
        },
        async markCompleted(jobId, outputMarkdown) {
            const { data, error } = await client
                .from("ai_jobs")
                .update({
                status: "completed",
                output_markdown: outputMarkdown,
                completed_at: new Date().toISOString(),
                error_message: null,
            })
                .eq("id", jobId)
                .select("*")
                .single();
            if (error) {
                throw error;
            }
            return data;
        },
        async markFailed(jobId, errorMessage) {
            const { data, error } = await client
                .from("ai_jobs")
                .update({
                status: "failed",
                error_message: errorMessage,
            })
                .eq("id", jobId)
                .select("*")
                .single();
            if (error) {
                throw error;
            }
            return data;
        },
        async storeDesignDocument(job, outputMarkdown) {
            if (!job.tool_id) {
                throw new Error("Job is not linked to a tool.");
            }
            const tool = await client.from("tools").select("*").eq("id", job.tool_id).single();
            if (tool.error || !tool.data) {
                throw tool.error ?? new Error("Tool not found.");
            }
            const { error } = await client.from("design_documents").insert({
                user_id: job.user_id,
                tool_id: job.tool_id,
                ai_job_id: job.id,
                title: `${tool.data.title ?? "Design"} DESIGN.md`,
                content_md: outputMarkdown,
                source_url: tool.data.canonical_url ?? tool.data.url,
            });
            if (error) {
                throw error;
            }
        },
    };
}
