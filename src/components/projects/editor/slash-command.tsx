import { Extension } from "@tiptap/core";
import Suggestion from "@tiptap/suggestion";
import { ReactRenderer } from "@tiptap/react";
import tippy from "tippy.js";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Heading1, Heading2, Heading3, List, ListOrdered, CheckSquare, Quote, Code2, Minus, LayoutTemplate } from "lucide-react";

export const CommandList = forwardRef((props: any, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = props.items[index];
    if (item) {
      props.command(item);
    }
  };

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length);
  };

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length);
  };

  const enterHandler = () => {
    selectItem(selectedIndex);
  };

  useEffect(() => setSelectedIndex(0), [props.items]);

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: any) => {
      if (event.key === "ArrowUp") {
        upHandler();
        return true;
      }
      if (event.key === "ArrowDown") {
        downHandler();
        return true;
      }
      if (event.key === "Enter") {
        enterHandler();
        return true;
      }
      return false;
    },
  }));

  return (
    <div className="flex flex-col gap-1 rounded-lg border border-[#d8d8cc] bg-white p-2 w-64 shadow-[0_12px_32px_rgba(31,31,31,0.12)] max-h-[300px] overflow-y-auto custom-scrollbar">
      {props.items.length ? (
        props.items.map((item: any, index: number) => (
          <button
            className={`flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-sm transition ${
              index === selectedIndex ? "bg-[#f5f5ee] text-[#1f1f1f]" : "text-[#55554f] hover:bg-[#f5f5ee]"
            }`}
            key={index}
            onClick={() => selectItem(index)}
          >
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white border border-[#e4e4d8]">
              {item.icon}
            </div>
            {item.title}
          </button>
        ))
      ) : (
        <div className="px-2 py-1.5 text-sm text-[#7a7a70]">Sem resultados</div>
      )}
    </div>
  );
});

CommandList.displayName = "CommandList";

export const getSuggestionItems = ({ query }: { query: string }) => {
  return [
    {
      title: "Templates de Conteúdo",
      icon: <LayoutTemplate className="size-4 text-[#ff5a1f]" />,
      command: ({ editor, range }: any) => {
        window.dispatchEvent(new CustomEvent('open-template-modal', { detail: { editor, range } }));
      },
    },
    {
      title: "Tarefa (To-do)",
      icon: <CheckSquare className="size-4 text-[#ff5a1f]" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleTaskList().run();
      },
    },
    {
      title: "Título 1",
      icon: <Heading1 className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run();
      },
    },
    {
      title: "Título 2",
      icon: <Heading2 className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run();
      },
    },
    {
      title: "Título 3",
      icon: <Heading3 className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run();
      },
    },
    {
      title: "Lista",
      icon: <List className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run();
      },
    },
    {
      title: "Lista Numerada",
      icon: <ListOrdered className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run();
      },
    },
    {
      title: "Citação",
      icon: <Quote className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleBlockquote().run();
      },
    },
    {
      title: "Código",
      icon: <Code2 className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).toggleCodeBlock().run();
      },
    },
    {
      title: "Separador",
      icon: <Minus className="size-4" />,
      command: ({ editor, range }: any) => {
        editor.chain().focus().deleteRange(range).setHorizontalRule().run();
      },
    },
  ]
    .filter((item) => item.title.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 10);
};

export const renderItems = () => {
  let component: ReactRenderer;
  let popup: any;

  return {
    onStart: (props: any) => {
      component = new ReactRenderer(CommandList, {
        props,
        editor: props.editor,
      });

      if (!props.clientRect) {
        return;
      }

      popup = tippy("body", {
        getReferenceClientRect: props.clientRect,
        appendTo: () => document.body,
        content: component.element,
        showOnCreate: true,
        interactive: true,
        trigger: "manual",
        placement: "bottom-start",
      });
    },

    onUpdate(props: any) {
      component.updateProps(props);

      if (!props.clientRect) {
        return;
      }

      popup[0].setProps({
        getReferenceClientRect: props.clientRect,
      });
    },

    onKeyDown(props: any) {
      if (props.event.key === "Escape") {
        popup[0].hide();
        return true;
      }
      return component.ref?.onKeyDown(props);
    },

    onExit() {
      popup[0].destroy();
      component.destroy();
    },
  };
};

export const SlashCommand = Extension.create({
  name: "slashCommand",

  addOptions() {
    return {
      suggestion: {
        char: "/",
        command: ({ editor, range, props }: any) => {
          props.command({ editor, range });
        },
      },
    };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        ...this.options.suggestion,
      }),
    ];
  },
});
