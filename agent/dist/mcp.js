import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createSupabaseClient } from "./supabase.js";
import { loadConfig } from "./config.js";
const serverInfo = {
    name: "stackvault",
    version: "0.1.0",
};
const currentDir = dirname(fileURLToPath(import.meta.url));
loadEnvFile(resolve(currentDir, "../.env"));
const tools = [
    {
        name: "stackvault_list_tools",
        description: "List saved StackVault tools from the personal library.",
        inputSchema: {
            type: "object",
            properties: {
                limit: {
                    type: "number",
                    minimum: 1,
                    maximum: 100,
                    description: "Maximum number of tools to return. Defaults to 20.",
                },
            },
            additionalProperties: false,
        },
    },
    {
        name: "stackvault_search_tools",
        description: "Search StackVault tools by title, description, URL, category, status, pricing, tags, or notes.",
        inputSchema: {
            type: "object",
            properties: {
                query: {
                    type: "string",
                    minLength: 1,
                    description: "Search text.",
                },
                limit: {
                    type: "number",
                    minimum: 1,
                    maximum: 100,
                    description: "Maximum number of matches to return. Defaults to 20.",
                },
            },
            required: ["query"],
            additionalProperties: false,
        },
    },
    {
        name: "stackvault_get_tool",
        description: "Get full details for one StackVault tool.",
        inputSchema: {
            type: "object",
            properties: {
                id: {
                    type: "string",
                    description: "Tool UUID.",
                },
            },
            required: ["id"],
            additionalProperties: false,
        },
    },
    {
        name: "stackvault_create_tool",
        description: "Create a new StackVault tool in the personal library.",
        inputSchema: {
            type: "object",
            properties: {
                url: { type: "string", description: "Tool URL." },
                title: { type: "string", description: "Optional title." },
                description: { type: "string", description: "Optional description." },
                canonical_url: { type: "string", description: "Optional canonical URL." },
                image_url: { type: "string", description: "Optional preview image URL." },
                favicon_url: { type: "string", description: "Optional favicon URL." },
                category: { type: "string", description: "Optional category." },
                tags: {
                    type: "array",
                    items: { type: "string" },
                    description: "Optional tags.",
                },
                notes: { type: "string", description: "Optional private notes." },
                pricing: {
                    type: "string",
                    enum: ["free", "freemium", "paid", "unknown"],
                    description: "Pricing model.",
                },
                status: {
                    type: "string",
                    enum: ["saved", "testing", "favorite", "using", "rejected"],
                    description: "Library status.",
                },
                rating: {
                    type: "number",
                    minimum: 1,
                    maximum: 5,
                    description: "Optional rating from 1 to 5.",
                },
                content_type: {
                    type: "string",
                    enum: ["tool", "site", "article", "video", "youtube_video", "other"],
                    description: "Saved item type.",
                },
            },
            required: ["url"],
            additionalProperties: false,
        },
    },
    {
        name: "stackvault_create_design_job",
        description: "Create a pending StackVault job to generate DESIGN.md for a saved tool.",
        inputSchema: {
            type: "object",
            properties: {
                tool_id: {
                    type: "string",
                    description: "Tool UUID.",
                },
            },
            required: ["tool_id"],
            additionalProperties: false,
        },
    },
    {
        name: "stackvault_list_jobs",
        description: "List recent StackVault AI jobs, optionally filtered by tool.",
        inputSchema: {
            type: "object",
            properties: {
                tool_id: {
                    type: "string",
                    description: "Optional tool UUID filter.",
                },
                limit: {
                    type: "number",
                    minimum: 1,
                    maximum: 100,
                    description: "Maximum number of jobs to return. Defaults to 20.",
                },
            },
            additionalProperties: false,
        },
    },
];
const config = loadConfig();
const supabase = createSupabaseClient(config);
let inputBuffer = "";
let inputEnded = false;
let messageQueue = Promise.resolve();
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
    inputBuffer += chunk;
    let newlineIndex = inputBuffer.indexOf("\n");
    while (newlineIndex !== -1) {
        const line = inputBuffer.slice(0, newlineIndex).trim();
        inputBuffer = inputBuffer.slice(newlineIndex + 1);
        if (line.length > 0) {
            messageQueue = messageQueue
                .then(() => handleMessage(line))
                .catch((error) => {
                sendError(null, -32000, errorToMessage(error));
            });
        }
        newlineIndex = inputBuffer.indexOf("\n");
    }
});
process.stdin.on("end", () => {
    inputEnded = true;
    void messageQueue.finally(exitIfComplete);
});
async function handleMessage(line) {
    let request;
    try {
        request = JSON.parse(line);
    }
    catch {
        sendError(null, -32700, "Parse error");
        return;
    }
    if (!request.method) {
        sendError(request.id ?? null, -32600, "Invalid Request");
        return;
    }
    if (request.id === undefined) {
        return;
    }
    try {
        switch (request.method) {
            case "initialize":
                sendResult(request.id, {
                    protocolVersion: "2024-11-05",
                    capabilities: {
                        tools: {},
                    },
                    serverInfo,
                });
                return;
            case "tools/list":
                sendResult(request.id, { tools });
                return;
            case "tools/call":
                sendResult(request.id, await callTool(request.params));
                return;
            case "resources/list":
                sendResult(request.id, { resources: [] });
                return;
            case "prompts/list":
                sendResult(request.id, { prompts: [] });
                return;
            default:
                sendError(request.id, -32601, `Method not found: ${request.method}`);
                return;
        }
    }
    catch (error) {
        sendError(request.id, -32000, errorToMessage(error));
    }
}
async function callTool(params) {
    const payload = asRecord(params, "tools/call params");
    const name = requireString(payload.name, "name");
    const args = asRecord(payload.arguments ?? {}, "arguments");
    switch (name) {
        case "stackvault_list_tools":
            return textResult(await listTools(args));
        case "stackvault_search_tools":
            return textResult(await searchTools(args));
        case "stackvault_get_tool":
            return textResult(await getTool(args));
        case "stackvault_create_tool":
            return textResult(await createTool(args));
        case "stackvault_create_design_job":
            return textResult(await createDesignJob(args));
        case "stackvault_list_jobs":
            return textResult(await listJobs(args));
        default:
            throw new Error(`Unknown tool: ${name}`);
    }
}
async function listTools(args) {
    const limit = optionalLimit(args.limit, 20);
    const { data, error } = await supabase
        .from("tools")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
    if (error) {
        throw error;
    }
    return {
        count: data?.length ?? 0,
        tools: (data ?? []).map(summarizeTool),
    };
}
async function searchTools(args) {
    const query = requireString(args.query, "query").trim().toLowerCase();
    const limit = optionalLimit(args.limit, 20);
    const { data, error } = await supabase
        .from("tools")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(200);
    if (error) {
        throw error;
    }
    const matches = (data ?? []).filter((tool) => [
        tool.url,
        tool.canonical_url,
        tool.title,
        tool.description,
        tool.category,
        tool.status,
        tool.pricing,
        tool.notes,
        ...(tool.tags ?? []),
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query));
    return {
        query,
        count: Math.min(matches.length, limit),
        total_matches: matches.length,
        tools: matches.slice(0, limit).map(summarizeTool),
    };
}
async function getTool(args) {
    const id = requireString(args.id, "id");
    const { data, error } = await supabase
        .from("tools")
        .select("*")
        .eq("id", id)
        .maybeSingle();
    if (error) {
        throw error;
    }
    if (!data) {
        throw new Error("Tool not found.");
    }
    return data;
}
async function createTool(args) {
    const url = requireString(args.url, "url");
    const tags = optionalStringArray(args.tags);
    const rating = optionalRating(args.rating);
    const insert = {
        url,
        canonical_url: optionalString(args.canonical_url) ?? url,
        title: optionalString(args.title) ?? null,
        description: optionalString(args.description) ?? null,
        image_url: optionalString(args.image_url) ?? null,
        favicon_url: optionalString(args.favicon_url) ?? null,
        category: optionalString(args.category) ?? null,
        tags,
        notes: optionalString(args.notes) ?? null,
        pricing: optionalPricing(args.pricing),
        status: optionalStatus(args.status),
        rating,
        content_type: optionalContentType(args.content_type),
    };
    const { data, error } = await supabase
        .from("tools")
        .insert(insert)
        .select("*")
        .single();
    if (error) {
        throw error;
    }
    return {
        created: true,
        tool: data,
    };
}
async function createDesignJob(args) {
    const toolId = requireString(args.tool_id, "tool_id");
    const { data: tool, error: toolError } = await supabase
        .from("tools")
        .select("*")
        .eq("id", toolId)
        .single();
    if (toolError || !tool) {
        throw toolError ?? new Error("Tool not found.");
    }
    const inputJson = {
        tool: {
            id: tool.id,
            url: tool.url,
            canonical_url: tool.canonical_url ?? tool.url,
            title: tool.title,
            description: tool.description,
            image_url: tool.image_url,
            favicon_url: tool.favicon_url,
            category: tool.category,
            tags: tool.tags,
            notes: tool.notes,
        },
        task: {
            type: "generate_design_md",
            goal: "Generate a reusable DESIGN.md based on this website as a design reference.",
            language: "pt-BR",
            style: "technical, clear, practical, reusable",
        },
    };
    const { data: job, error: jobError } = await supabase
        .from("ai_jobs")
        .insert({
        tool_id: tool.id,
        type: "generate_design_md",
        status: "pending",
        input_json: inputJson,
        user_id: tool.user_id ?? null,
    })
        .select("*")
        .single();
    if (jobError) {
        throw jobError;
    }
    return {
        created: true,
        job: job,
    };
}
async function listJobs(args) {
    const limit = optionalLimit(args.limit, 20);
    const toolId = optionalString(args.tool_id);
    let query = supabase
        .from("ai_jobs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
    if (toolId) {
        query = query.eq("tool_id", toolId);
    }
    const { data, error } = await query;
    if (error) {
        throw error;
    }
    return {
        count: data?.length ?? 0,
        jobs: data ?? [],
    };
}
function summarizeTool(tool) {
    return {
        id: tool.id,
        title: tool.title,
        url: tool.canonical_url ?? tool.url,
        description: tool.description,
        category: tool.category,
        tags: tool.tags ?? [],
        pricing: tool.pricing,
        status: tool.status,
        rating: tool.rating,
        content_type: tool.content_type,
        created_at: tool.created_at,
    };
}
function textResult(value) {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(value, null, 2),
            },
        ],
    };
}
function sendResult(id, result) {
    writeMessage({
        jsonrpc: "2.0",
        id,
        result,
    });
}
function sendError(id, code, message) {
    writeMessage({
        jsonrpc: "2.0",
        id,
        error: {
            code,
            message,
        },
    });
}
function writeMessage(message) {
    process.stdout.write(`${JSON.stringify(message)}\n`);
}
function exitIfComplete() {
    if (inputEnded) {
        setTimeout(() => {
            process.exit(0);
        }, 25);
    }
}
function asRecord(value, label) {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        throw new Error(`${label} must be an object.`);
    }
    return value;
}
function requireString(value, label) {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${label} must be a non-empty string.`);
    }
    return value.trim();
}
function optionalString(value) {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== "string") {
        throw new Error("Expected string value.");
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}
function optionalStringArray(value) {
    if (value === undefined || value === null) {
        return [];
    }
    if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
        throw new Error("tags must be an array of strings.");
    }
    return value.map((item) => item.trim()).filter(Boolean);
}
function optionalPricing(value) {
    const pricing = optionalString(value) ?? "unknown";
    if (!["free", "freemium", "paid", "unknown"].includes(pricing)) {
        throw new Error("pricing must be one of: free, freemium, paid, unknown.");
    }
    return pricing;
}
function optionalStatus(value) {
    const status = optionalString(value) ?? "saved";
    if (!["saved", "testing", "favorite", "using", "rejected"].includes(status)) {
        throw new Error("status must be one of: saved, testing, favorite, using, rejected.");
    }
    return status;
}
function optionalContentType(value) {
    const contentType = optionalString(value) ?? "tool";
    if (!["tool", "site", "article", "video", "youtube_video", "other"].includes(contentType)) {
        throw new Error("content_type must be one of: tool, site, article, video, youtube_video, other.");
    }
    return contentType;
}
function optionalRating(value) {
    if (value === undefined || value === null) {
        return null;
    }
    if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 5) {
        throw new Error("rating must be an integer from 1 to 5.");
    }
    return value;
}
function optionalLimit(value, fallback) {
    if (value === undefined || value === null) {
        return fallback;
    }
    if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
        throw new Error("limit must be a positive integer.");
    }
    return Math.min(value, 100);
}
function loadEnvFile(path) {
    if (!existsSync(path)) {
        return;
    }
    for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            continue;
        }
        const separatorIndex = trimmed.indexOf("=");
        if (separatorIndex === -1) {
            continue;
        }
        const key = trimmed.slice(0, separatorIndex).trim();
        const rawValue = trimmed.slice(separatorIndex + 1).trim();
        if (!key || process.env[key] !== undefined) {
            continue;
        }
        process.env[key] = unquoteEnvValue(rawValue);
    }
}
function unquoteEnvValue(value) {
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
        return value.slice(1, -1);
    }
    return value;
}
function errorToMessage(error) {
    if (error instanceof Error) {
        return error.message;
    }
    if (error && typeof error === "object") {
        const maybeMessage = "message" in error ? error.message : null;
        if (typeof maybeMessage === "string" && maybeMessage.length > 0) {
            return maybeMessage;
        }
        return JSON.stringify(error);
    }
    return "Unknown server error";
}
