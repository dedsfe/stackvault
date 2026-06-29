import { spawn } from "node:child_process";
import path from "node:path";
export async function runCodexPrompt(config, jobDir, prompt) {
    const [command, ...baseArgs] = config.CODEX_COMMAND.trim().split(/\s+/);
    if (!command) {
        throw new Error("CODEX_COMMAND is empty.");
    }
    await runCommand(command, [
        ...baseArgs,
        "--sandbox",
        "workspace-write",
        "--output-last-message",
        path.join(jobDir, ".codex-last-message.md"),
        "--cd",
        jobDir,
        prompt,
    ]);
}
function runCommand(command, args) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            stdio: ["ignore", "pipe", "pipe"],
            shell: false,
        });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (chunk) => {
            stdout += chunk.toString();
        });
        child.stderr.on("data", (chunk) => {
            stderr += chunk.toString();
        });
        child.on("error", reject);
        child.on("close", (code) => {
            if (code === 0) {
                resolve();
                return;
            }
            reject(new Error(`Codex command failed with exit code ${code}: ${stderr || stdout}`.slice(0, 2000)));
        });
    });
}
