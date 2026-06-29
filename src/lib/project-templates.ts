export type ProjectTemplate = {
  id: string;
  label: string;
  description: string;
  markdown: string;
};

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "do",
    label: "Do",
    description: "Algo que funcionou e deve ser repetido.",
    markdown: `## Do

**Título:**
**Contexto:**
**Por que funciona:**
**Aplicar quando:**
**Projeto relacionado:**
`,
  },
  {
    id: "dont",
    label: "Don't",
    description: "Erro ou decisão que deve ser evitada.",
    markdown: `## Don't

**Título:**
**Erro a evitar:**
**Por que isso é ruim:**
**Alternativa melhor:**
**Aplicar quando:**
`,
  },
  {
    id: "learning",
    label: "Learning",
    description: "Aprendizado reutilizável para projetos futuros.",
    markdown: `## Learning

**Título:**
**Aprendizado:**
**Categoria:**
**Aplicar no futuro:**
**Importância:**
`,
  },
  {
    id: "decision",
    label: "Decision",
    description: "Uma decisão importante e o motivo por trás dela.",
    markdown: `## Decision

**Decisão:**
**Motivo:**
**Alternativas consideradas:**
**Resultado esperado:**
**Resultado real:**
`,
  },
  {
    id: "mistake",
    label: "Mistake",
    description: "Um erro cometido e como evitá-lo.",
    markdown: `## Mistake

**Erro:**
**Contexto:**
**Custo:**
**Como evitar no futuro:**
`,
  },
  {
    id: "onboarding-flow",
    label: "Onboarding Flow",
    description: "Visão geral de um fluxo de onboarding.",
    markdown: `## Onboarding Flow

**Nome:**
**Objetivo:**
**Número de etapas:**
**Métrica principal:**
**Risco principal:**
**Status:**
`,
  },
  {
    id: "onboarding-step",
    label: "Onboarding Step",
    description: "Uma tela/etapa específica do onboarding.",
    markdown: `## Onboarding Step

**Etapa:**
**Nome da tela:**
**Objetivo da etapa:**
**Headline:**
**Subcopy:**
**CTA:**
**Tipo da tela:**
**Emoção desejada:**
**Risco:**
**Notas:**
`,
  },
  {
    id: "checklist",
    label: "Checklist",
    description: "Lista de itens a fazer.",
    markdown: `## Checklist

- [ ] Item 1
- [ ] Item 2
- [ ] Item 3
`,
  },
  {
    id: "feature-spec",
    label: "Feature Spec",
    description: "Especificação de uma feature.",
    markdown: `## Feature Spec

**Feature:**
**Problema:**
**Solução:**
**Fluxo do usuário:**
**Estados:**
**Edge cases:**
**Critério de sucesso:**
`,
  },
  {
    id: "paywall-notes",
    label: "Paywall Notes",
    description: "Notas sobre oferta, preço e objeções do paywall.",
    markdown: `## Paywall Notes

**Oferta:**
**Headline:**
**Benefício principal:**
**Objeções:**
**CTA:**
**Preço:**
**Teste A/B:**
`,
  },
  {
    id: "app-store-notes",
    label: "App Store Notes",
    description: "Metadados e copy para a App Store.",
    markdown: `## App Store Notes

**Nome do app:**
**Subtitle:**
**Descrição:**
**Keywords:**
**Screenshots necessárias:**
**Promessa principal:**
`,
  },
  {
    id: "notification-notes",
    label: "Notification Notes",
    description: "Copy e timing de uma notificação.",
    markdown: `## Notification Notes

**Objetivo:**
**Momento de envio:**
**Copy:**
**Tom:**
**Deep link:**
**Risco:**
`,
  },
  {
    id: "design-reference",
    label: "Design Reference",
    description: "Uma referência de design e o que aproveitar.",
    markdown: `## Design Reference

**Referência:**
**O que copiar:**
**O que evitar:**
**Cores:**
**Tipografia:**
**Componentes úteis:**
`,
  },
];
