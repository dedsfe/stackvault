"use client";

import { useEffect, useState, useRef } from "react";
import {
  Bold,
  Check,
  Code2,
  Copy,
  Download,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  FileText,
  Italic,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
  Redo2,
  Save,
  Undo2,
  CheckSquare,
  X,
  ChevronRight,
  LayoutTemplate
} from "lucide-react";
import { EditorContent, useEditor } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { TaskList } from "@tiptap/extension-task-list";
import { Markdown } from "tiptap-markdown";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { SlashCommand, getSuggestionItems, renderItems } from "./editor/slash-command";
import { SmartTaskItem } from "./editor/SmartTaskItem";

const TEMPLATE_CATEGORIES = [
  {
    id: "shorts-high-conversion",
    name: "Shorts & Reels (Alta Conversão)",
    description: "Formatos virais de 2026 testados para retenção e engajamento nos primeiros 1.5s",
    templates: [
      {
        title: "Hook de Curiosidade (Curiosity Gap)",
        content: [
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🎣 Hook (1.5s)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Áudio: "A maioria das pessoas erra completamente em [Tópico]. Aqui está a verdade..."' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Visual: Você em movimento (caminhando) ou segurando um objeto inusitado.' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '📖 Valor (Micro-Learning)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Explique o erro comum.' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Entregue a solução em 3 passos ultra-rápidos com texto dinâmico na tela.' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🎯 Fechamento (CTA)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '"Já me segue pra não cometer mais esse erro amanhã."' }] }
        ],
        preview: "A maioria das pessoas erra completamente em..."
      },
      {
        title: "Início no Meio da Ação (Mid-Action Start)",
        content: [
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🎬 Hook Visual (0s - Sem "Oi Galera")' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Visual: Comece o vídeo com a mão na massa (cortando algo, digitando rápido, resultado final na tela).' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Áudio: "Se você quer [Resultado Desejado], precisa aplicar a regra de [Nome da sua regra]."' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '📖 O Conceito' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Explique a lógica de forma densa (cortes rápidos, sem pausas para respirar).' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🎯 Fechamento de Valor' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '"Fiz um guia gratuito detalhando isso. Link na bio."' }] }
        ],
        preview: "Comece o vídeo com a mão na massa (cortes rápidos)..."
      },
      {
        title: "Hook Contrariano (Quebra de Paradigma)",
        content: [
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🚫 Hook (Desafio)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '"Pare de fazer [Hábito Comum] agora mesmo se você quiser alcançar [Resultado]."' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '📊 A Prova Oculta' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Apresentar a verdade que ninguém conta. Mostrar print/prova visual de resultado na tela.' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🛠 O Que Fazer em Vez Disso' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Dê o passo a passo da nova atitude/estratégia.' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🎯 CTA de Salvamento' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '"Salve esse vídeo para aplicar amanhã cedo."' }] }
        ],
        preview: "Pare de fazer [Hábito Comum] agora mesmo se..."
      }
    ]
  },
  {
    id: "authentic-founder",
    name: "Autenticidade (Founder-Led / Bastidores)",
    description: "Para gerar conexão real. Audiências de 2026 rejeitam conteúdos 100% polidos.",
    templates: [
      {
        title: "Storytelling de Micro-Frustração (Pain Point)",
        content: [
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🌪 O Ponto de Dor (Hook)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Câmera na mão, iluminação natural, zero edição absurda.' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Áudio: "Se o seu [Processo/Negócio] continua falhando repetidamente, foi exatamente isso que eu fiz para resolver."' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '💡 A Revelação Raw' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Fale da dor real de forma vulnerável. Depois, dê 1 (e apenas 1) dica de extremo valor que mudou o jogo.' }] },
          { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: '🤝 CTA de Comunidade' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '"Quem mais está passando por essa exata fase? Me conta nos comentários."' }] }
        ],
        preview: "Câmera na mão, iluminação natural, zero edição. 'Se o seu...'"
      }
    ]
  },
  {
    id: "longform-hub",
    name: "YouTube (Pilar Hub & Spoke)",
    description: "Vídeos longos projetados para serem recortados (repurposed) por IA.",
    templates: [
      {
        title: "Guia Profundo Otimizado para Cortes",
        content: [
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '1. O Gancho Mestre (0-30s)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Corte impactante: "Hoje vou te mostrar o sistema exato que gerou [Resultado]."' }] },
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '2. Segmento A: O Problema Central (3 min)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '[Ideal para gerar 1 Corte curto de "Conscientização"]' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Explique por que as pessoas falham. Frase de efeito: "A maioria foca em X, quando deveria focar em Y."' }] },
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '3. Segmento B: A Ferramenta/Solução (5 min)' }] },
          { type: 'paragraph', content: [{ type: 'text', text: '[Ideal para gerar 2 Cortes curtos de "Tutorial"]' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Compartilhe tela, mostre o processo passo a passo.' }] },
          { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: '4. Conclusão Direta' }] },
          { type: 'paragraph', content: [{ type: 'text', text: 'Recomendação de outro vídeo pilar do seu canal em vez de pedir like genérico.' }] }
        ],
        preview: "Guia profundo estruturado estrategicamente para render cortes curtos..."
      }
    ]
  }
];

type SaveStatus = "saved" | "unsaved" | "saving" | "error";

type ProjectMarkdownEditorProps = {
  projectId?: string;
  initialContent: string;
  initialJson?: any;
  fileBaseName?: string;
  onSave: (data: { content_md: string; content_json: any }) => Promise<void>;
};

export function ProjectMarkdownEditor({
  projectId,
  initialContent,
  initialJson,
  fileBaseName = "project",
  onSave,
}: ProjectMarkdownEditorProps) {
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  // Template Modal State
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [templateContext, setTemplateContext] = useState<{ editor: Editor; range: any } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      TaskList.configure({
        HTMLAttributes: {
          class: "project-editor__task-list",
        },
      }),
      SmartTaskItem.configure({
        projectId: projectId, // Passed into extension config so the nodeview can access it
        nested: true,
        HTMLAttributes: {
          class: "project-editor__task-item",
        },
      }),
      Placeholder.configure({
        placeholder: 'Digite seu texto, ou digite "/" para ver os comandos.',
      }),
      Markdown.configure({
        breaks: true,
        linkify: true,
        html: false,
        transformPastedText: true,
        transformCopiedText: true,
      }),
      SlashCommand.configure({
        suggestion: {
          items: getSuggestionItems,
          render: renderItems,
        },
      }),
    ],
    content: initialJson && Object.keys(initialJson).length > 0 ? initialJson : initialContent,
    editorProps: {
      attributes: {
        class: "project-editor__surface",
      },
    },
    onUpdate: ({ editor: nextEditor }) => {
      const markdown = (nextEditor.storage as {
        markdown?: { getMarkdown: () => string };
      }).markdown?.getMarkdown();
      if (!markdown) {
        return;
      }
      setContent(markdown);
      setStatus("unsaved");
      setErrorMessage(null);
    },
  });

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  // Listen for the custom event to open the template modal
  useEffect(() => {
    const handleOpenModal = (e: Event) => {
      const customEvent = e as CustomEvent;
      setTemplateContext(customEvent.detail);
      setSelectedCategory(null); // Reset category when opening
      setIsTemplateModalOpen(true);
    };

    window.addEventListener('open-template-modal', handleOpenModal);
    return () => window.removeEventListener('open-template-modal', handleOpenModal);
  }, []);

  const handleSelectTemplate = (templateContent: any[]) => {
    if (templateContext) {
      templateContext.editor
        .chain()
        .focus()
        .deleteRange(templateContext.range)
        .insertContent(templateContent)
        .run();
    }
    setIsTemplateModalOpen(false);
    setTemplateContext(null);
  };

  const getMarkdown = () =>
    (editor?.storage as {
      markdown?: { getMarkdown: () => string };
    }).markdown?.getMarkdown() ?? content;

  const handleSave = async () => {
    if (status === "saving") {
      return;
    }
    try {
      setStatus("saving");
      setErrorMessage(null);
      const markdown = getMarkdown();
      const json = editor?.getJSON() || {};
      await onSave({ content_md: markdown, content_json: json });
      setContent(markdown);
      setStatus("saved");
    } catch (caughtError) {
      setStatus("error");
      setErrorMessage(
        caughtError instanceof Error
          ? caughtError.message
          : "Nao foi possivel salvar as notas.",
      );
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getMarkdown());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadMD = () => {
    const markdown = getMarkdown();
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${fileBaseName || "project"}.md`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPNG = async () => {
    if (!editorRef.current) return;
    const canvas = await html2canvas(editorRef.current, {
      scale: 2,
      useCORS: true,
    });
    const url = canvas.toDataURL("image/png");
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${fileBaseName || "project"}.png`;
    anchor.click();
  };

  const handleDownloadPDF = async () => {
    if (!editorRef.current) return;
    const canvas = await html2canvas(editorRef.current, {
      scale: 2,
      useCORS: true,
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [canvas.width, canvas.height],
    });
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save(`${fileBaseName || "project"}.pdf`);
  };

  return (
    <section className="mt-8 border-t border-[#e4e4d8] pt-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold text-[#1f1f1f]">Editor</h2>
          <StatusBadge status={status} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
          >
            {copied ? (
              <Check className="size-4 text-[#ff5a1f]" />
            ) : (
              <Copy className="size-4 text-[#7a7a70]" />
            )}
            {copied ? "Copiado" : "Copy MD"}
          </button>
          
          <div className="flex items-center gap-1 border-l border-[#d8d8cc] pl-2 ml-1">
            <button
              type="button"
              onClick={handleDownloadMD}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
              title="Download Markdown"
            >
              <Download className="size-4 text-[#7a7a70]" />
              .MD
            </button>
            <button
              type="button"
              onClick={handleDownloadPNG}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
              title="Download PNG"
            >
              <ImageIcon className="size-4 text-[#7a7a70]" />
              .PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
              title="Download PDF"
            >
              <FileText className="size-4 text-[#7a7a70]" />
              .PDF
            </button>
          </div>
          
          <button
            type="button"
            onClick={handleSave}
            disabled={status === "saving"}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-[#ff5a1f] px-3.5 text-sm font-semibold text-white transition hover:bg-[#e64d19] focus:outline-none focus:ring-2 focus:ring-[#ffcab3] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "saving" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-[12px] border border-[#d8d8cc] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4d8] px-4 py-3">
          <Toolbar editor={editor} />
          <span className="text-xs font-medium text-[#7a7a70]">
            WYSIWYG com saída em Markdown
          </span>
        </div>

        <div className="project-editor" ref={editorRef}>
          <EditorContent editor={editor} />
        </div>
      </div>

      <p className="mt-2 text-xs text-[#9a9a8f]">
        O texto é salvo como Markdown, mas você edita direto no formato
        renderizado.
      </p>

      {status === "error" && errorMessage ? (
        <p className="mt-2 text-sm text-[#b42318]">{errorMessage}</p>
      ) : null}

      {/* Template Modal */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1f1f]/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[85vh] overflow-hidden border border-[#d8d8cc] animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-[#e4e4d8] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#fff0e8]">
                  <LayoutTemplate className="size-5 text-[#ff5a1f]" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1f1f1f]">Templates de Conteúdo</h3>
                  <p className="text-sm text-[#7a7a70]">
                    {selectedCategory 
                      ? TEMPLATE_CATEGORIES.find(c => c.id === selectedCategory)?.name 
                      : "Selecione uma categoria de formato"}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsTemplateModalOpen(false)}
                className="text-[#9a9a8f] hover:text-[#1f1f1f] transition p-2 rounded-md hover:bg-[#f5f5ee]"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-[#fcfcf9]">
              {!selectedCategory ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {TEMPLATE_CATEGORIES.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className="flex flex-col text-left p-5 rounded-xl border border-[#d8d8cc] bg-white shadow-sm hover:shadow-md hover:border-[#ffcab3] transition group"
                    >
                      <h4 className="text-base font-bold text-[#1f1f1f] group-hover:text-[#ff5a1f] transition">{category.name}</h4>
                      <p className="text-sm text-[#7a7a70] mt-1 mb-4">{category.description}</p>
                      <div className="mt-auto flex items-center text-sm font-medium text-[#ff5a1f]">
                        Ver {category.templates.length} templates
                        <ChevronRight className="size-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <button 
                    onClick={() => setSelectedCategory(null)}
                    className="text-sm font-medium text-[#7a7a70] hover:text-[#1f1f1f] transition mb-2 inline-flex items-center gap-1"
                  >
                    <ChevronRight className="size-4 rotate-180" /> Voltar para categorias
                  </button>
                  <div className="grid grid-cols-1 gap-4">
                    {TEMPLATE_CATEGORIES.find(c => c.id === selectedCategory)?.templates.map((template, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSelectTemplate(template.content)}
                        className="flex flex-col text-left p-5 rounded-xl border border-[#d8d8cc] bg-white shadow-sm hover:shadow-md hover:border-[#ffcab3] transition group"
                      >
                        <h4 className="text-base font-bold text-[#1f1f1f] group-hover:text-[#ff5a1f] transition mb-2">{template.title}</h4>
                        <div className="text-xs text-[#7a7a70] bg-[#f5f5ee] p-3 rounded-lg w-full line-clamp-2 italic">
                          {template.preview}
                        </div>
                        <div className="mt-3 flex items-center text-sm font-medium text-[#ff5a1f]">
                          Usar este template
                          <ChevronRight className="size-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Toolbar({
  editor,
}: {
  editor: Editor | null;
}) {
  if (!editor) {
    return <div className="h-9" />;
  }

  return (
    <div className="flex flex-wrap gap-1">
      <ToolbarButton
        label="Negrito"
        icon={<Bold className="size-4" />}
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <ToolbarButton
        label="Itálico"
        icon={<Italic className="size-4" />}
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <ToolbarButton
        label="Título 1"
        icon={<Heading1 className="size-4" />}
        active={editor.isActive("heading", { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      />
      <ToolbarButton
        label="Título 2"
        icon={<Heading2 className="size-4" />}
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      />
      <ToolbarButton
        label="Título 3"
        icon={<Heading3 className="size-4" />}
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      />
      <ToolbarButton
        label="Lista"
        icon={<List className="size-4" />}
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Lista numerada"
        icon={<ListOrdered className="size-4" />}
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      />
      <ToolbarButton
        label="Checklist"
        icon={<CheckSquare className="size-4" />}
        active={editor.isActive("taskList")}
        onClick={() => editor.chain().focus().toggleTaskList().run()}
      />
      <ToolbarButton
        label="Citação"
        icon={<Quote className="size-4" />}
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      />
      <ToolbarButton
        label="Código"
        icon={<Code2 className="size-4" />}
        active={editor.isActive("codeBlock")}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
      />
      <ToolbarButton
        label="Linha"
        icon={<Minus className="size-4" />}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      />
      <ToolbarButton
        label="Desfazer"
        icon={<Undo2 className="size-4" />}
        disabled={!editor.can().chain().focus().undo().run()}
        onClick={() => editor.chain().focus().undo().run()}
      />
      <ToolbarButton
        label="Refazer"
        icon={<Redo2 className="size-4" />}
        disabled={!editor.can().chain().focus().redo().run()}
        onClick={() => editor.chain().focus().redo().run()}
      />
    </div>
  );
}

function ToolbarButton({
  label,
  icon,
  onClick,
  active = false,
  disabled = false,
}: {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-8 items-center justify-center gap-2 rounded-md border px-2.5 text-sm transition ${
        active
          ? "border-[#ffcab3] bg-[#fff0e8] text-[#1f1f1f]"
          : "border-[#d8d8cc] bg-white text-[#55554f] hover:bg-[#f5f5ee] hover:text-[#1f1f1f]"
      } disabled:cursor-not-allowed disabled:opacity-40`}
    >
      {icon}
    </button>
  );
}

function StatusBadge({ status }: { status: SaveStatus }) {
  const config: Record<SaveStatus, { label: string; className: string }> = {
    saved: {
      label: "Salvo",
      className: "border-[#cfe3cf] bg-[#f1f7f1] text-[#2f6f3f]",
    },
    unsaved: {
      label: "Não salvo",
      className: "border-[#e4e4d8] bg-[#f1f1e8] text-[#7a7a70]",
    },
    saving: {
      label: "Salvando...",
      className: "border-[#ffd9c4] bg-[#fff0e8] text-[#b14a1f]",
    },
    error: {
      label: "Erro ao salvar",
      className: "border-[#e5b5b0] bg-white text-[#b42318]",
    },
  };
  const { label, className } = config[status];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}
