import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { AIJob } from "./types.js";

export function expandTilde(input: string): string {
  if (input === "~") {
    return os.homedir();
  }

  if (input.startsWith("~/")) {
    return path.join(os.homedir(), input.slice(2));
  }

  return input;
}

export function getJobDir(baseDir: string, jobId: string): string {
  return path.join(expandTilde(baseDir), jobId);
}

export function getExpandedBaseDir(baseDir: string): string {
  return expandTilde(baseDir);
}

export async function prepareJobDirectory(baseDir: string, jobId: string) {
  const jobDir = getJobDir(baseDir, jobId);
  await fs.mkdir(jobDir, { recursive: true });
  return jobDir;
}

export async function writeJobFiles(
  jobDir: string,
  job: AIJob,
  promptMarkdown: string,
) {
  await fs.writeFile(
    path.join(jobDir, "input.json"),
    `${JSON.stringify(job.input_json, null, 2)}\n`,
    "utf8",
  );
  await fs.writeFile(path.join(jobDir, "prompt.md"), promptMarkdown, "utf8");
}

export async function readDesignMarkdown(jobDir: string): Promise<string> {
  try {
    return await fs.readFile(path.join(jobDir, "DESIGN.md"), "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      throw error;
    }

    return fs.readFile(path.join(jobDir, ".codex-last-message.md"), "utf8");
  }
}
