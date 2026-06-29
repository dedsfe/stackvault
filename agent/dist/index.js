import "dotenv/config";
import fs from "node:fs/promises";
import { loadConfig } from "./config.js";
import { createSupabaseClient } from "./supabase.js";
import { createJobRepository } from "./jobs.js";
import { buildPromptMarkdown } from "./prompts.js";
import { getExpandedBaseDir, prepareJobDirectory, readDesignMarkdown, writeJobFiles, } from "./files.js";
import { runCodexPrompt } from "./codex.js";
const config = loadConfig();
const client = createSupabaseClient(config);
const jobs = createJobRepository(client);
async function processJob(job) {
    const jobDir = await prepareJobDirectory(config.STACKVAULT_AGENT_WORKDIR, job.id);
    const prompt = buildPromptMarkdown(job);
    await writeJobFiles(jobDir, job, prompt);
    const processingJob = await jobs.markProcessing(job.id, jobDir);
    try {
        await runCodexPrompt(config, jobDir, prompt);
        const outputMarkdown = await readDesignMarkdown(jobDir);
        const completedJob = await jobs.markCompleted(processingJob.id, outputMarkdown);
        await jobs.storeDesignDocument(completedJob, outputMarkdown);
        console.log(`[stackvault-agent] completed ${completedJob.id}`);
    }
    catch (error) {
        const message = error instanceof Error ? error.message : "Unknown job failure";
        await jobs.markFailed(job.id, message.slice(0, 500));
        console.error(`[stackvault-agent] failed ${job.id}: ${message}`);
    }
}
async function pollOnce() {
    const pendingJobs = await jobs.listPendingDesignJobs();
    for (const job of pendingJobs) {
        await processJob(job);
    }
}
async function main() {
    console.log("[stackvault-agent] started");
    await fs.mkdir(getExpandedBaseDir(config.STACKVAULT_AGENT_WORKDIR), {
        recursive: true,
    });
    while (true) {
        try {
            await pollOnce();
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error(`[stackvault-agent] poll error: ${message}`);
        }
        await new Promise((resolve) => setTimeout(resolve, config.POLL_INTERVAL_MS));
    }
}
void main();
