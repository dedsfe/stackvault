import type { AIJob } from "./types.js";

export function buildPromptMarkdown(job: AIJob): string {
  const title = safeString(job.input_json, ["tool", "title"]) ?? "this website";
  const url = safeString(job.input_json, ["tool", "url"]) ?? "";

  return `# Task

Generate a \`DESIGN.md\` file based on the website/tool data in \`input.json\`.

The output must be practical, technical and reusable as a design reference for future projects.

Write in Brazilian Portuguese.

# Context

Tool title: ${title}
Tool URL: ${url}

# Input

Read the file \`input.json\`.

# Output file

Create a file named:

\`DESIGN.md\`

Your final response must be the exact full markdown content for \`DESIGN.md\`.
Do not return a summary of what you did.

# Required structure

The markdown must include:

## 1. Visão geral do design

Explain the visual style of the website.

## 2. Personalidade visual

Describe the feeling of the interface.

## 3. Paleta de cores

List detected or inferred colors.

## 4. Tipografia

Describe font choices, hierarchy and text behavior.

## 5. Layout

Describe spacing, container width, grid/list behavior, header, sections and content hierarchy.

## 6. Componentes principais

Describe visible or expected components:
- header
- cards
- buttons
- forms
- tags
- sections
- footer

## 7. Regras de UI

Write practical implementation rules.

## 8. O que copiar

List the ideas worth reusing.

## 9. O que evitar

List what should not be copied.

## 10. Prompt resumido para Codex

Create a short prompt that can be reused to ask Codex to build a page with this design direction.

# Style

The document must be:
- clear
- technical
- organized
- useful for a developer
- not generic
- not full of marketing fluff
- focused on practical design decisions

# Important

Do not invent exact data if it is not present.
If something is inferred, say it is inferred.
Prioritize reusable design principles.`;
}

function safeString(value: unknown, path: string[]): string | null {
  let current: unknown = value;

  for (const key of path) {
    if (!current || typeof current !== "object" || !(key in current)) {
      return null;
    }

    current = (current as Record<string, unknown>)[key];
  }

  return typeof current === "string" ? current : null;
}
