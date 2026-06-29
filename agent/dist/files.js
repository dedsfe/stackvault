import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
export function expandTilde(input) {
    if (input === "~") {
        return os.homedir();
    }
    if (input.startsWith("~/")) {
        return path.join(os.homedir(), input.slice(2));
    }
    return input;
}
export function getJobDir(baseDir, jobId) {
    return path.join(expandTilde(baseDir), jobId);
}
export function getExpandedBaseDir(baseDir) {
    return expandTilde(baseDir);
}
export async function prepareJobDirectory(baseDir, jobId) {
    const jobDir = getJobDir(baseDir, jobId);
    await fs.mkdir(jobDir, { recursive: true });
    return jobDir;
}
export async function writeJobFiles(jobDir, job, promptMarkdown) {
    await fs.writeFile(path.join(jobDir, "input.json"), `${JSON.stringify(job.input_json, null, 2)}\n`, "utf8");
    await fs.writeFile(path.join(jobDir, "prompt.md"), promptMarkdown, "utf8");
}
export async function readDesignMarkdown(jobDir) {
    try {
        return await fs.readFile(path.join(jobDir, "DESIGN.md"), "utf8");
    }
    catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
        return fs.readFile(path.join(jobDir, ".codex-last-message.md"), "utf8");
    }
}
