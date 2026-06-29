import { mergeAttributes, NodeViewProps, NodeViewWrapper } from '@tiptap/react';
import TaskItem from '@tiptap/extension-task-item';
import { ReactNodeViewRenderer } from '@tiptap/react';
import { Calendar as CalendarIcon, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import tippy from 'tippy.js';
import 'tippy.js/dist/tippy.css';
import 'tippy.js/themes/light.css';

export const SmartTaskItem = TaskItem.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      taskId: {
        default: null,
      },
      dueDate: {
        default: null,
      }
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(SmartTaskNodeView);
  },
});

function SmartTaskNodeView(props: NodeViewProps) {
  const { node, updateAttributes, extension } = props;
  const { checked, dueDate, taskId } = node.attrs;
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateInput, setDateInput] = useState(dueDate || '');

  const projectId = extension.options.projectId;

  useEffect(() => {
    // If no taskId and we have a projectId, create a new task in the DB
    if (!taskId && projectId && !node.attrs.syncing) {
      updateAttributes({ syncing: true }); // Prevent double creation
      import('@/lib/db/tasks').then(({ createTask }) => {
        createTask({
          project_id: projectId,
          title: node.textContent || 'Nova tarefa',
          is_completed: checked,
          due_date: dueDate || null
        }).then((task) => {
          updateAttributes({ taskId: task.id, syncing: false });
        }).catch((err) => {
          console.error("Failed to sync task", err);
          updateAttributes({ syncing: false });
        });
      });
    }
  }, [taskId, projectId, checked, dueDate]); // removed node.textContent from deps

  // Listen to text changes to update the task title
  useEffect(() => {
    if (!taskId) return;
    
    let timeout: NodeJS.Timeout;
    const handleUpdate = () => {
      // Debounce the update
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (typeof props.getPos !== 'function') return;
        const pos = props.getPos();
        if (pos === undefined) return;
        
        const currentNode = props.editor.state.doc.nodeAt(pos);
        if (!currentNode) return;
        
        const currentTitle = currentNode.textContent || 'Nova tarefa';
        import('@/lib/db/tasks').then(({ updateTask }) => {
          updateTask(taskId, { title: currentTitle }).catch(console.error);
        });
      }, 1000);
    };

    const editor = props.editor;
    editor.on('update', handleUpdate);

    return () => {
      clearTimeout(timeout);
      editor.off('update', handleUpdate);
    };
  }, [taskId, props.editor, props]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    updateAttributes({ checked: isChecked });
    if (taskId) {
      import('@/lib/db/tasks').then(({ updateTask }) => {
        updateTask(taskId, { is_completed: isChecked });
      });
    }
  };

  const handleDateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateAttributes({ dueDate: dateInput });
    setShowDatePicker(false);
    if (taskId) {
      import('@/lib/db/tasks').then(({ updateTask }) => {
        updateTask(taskId, { due_date: dateInput || null });
      });
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    // Adiciona o timezone offset para evitar que a data volte 1 dia
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(date);
  };

  return (
    <NodeViewWrapper className="flex items-start gap-2 py-1 group">
      <div className="mt-1 flex items-center justify-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={handleChange}
          className="size-4 rounded-sm border-[#d8d8cc] text-[#ff5a1f] focus:ring-[#ffcab3]"
        />
      </div>
      
      <div className="flex-1 min-w-0">
        <div 
          className={`outline-none min-h-[24px] ${checked ? 'line-through text-[#7a7a70]' : 'text-[#1f1f1f]'}`} 
          data-node-view-content="" 
        />
      </div>

      <div className="relative flex items-center opacity-0 transition-opacity group-hover:opacity-100">
        {dueDate && !showDatePicker && (
          <span className="mr-2 text-xs font-medium text-[#7a7a70] bg-[#f5f5ee] px-2 py-1 rounded-md flex items-center gap-1">
            <CalendarIcon className="size-3" />
            {formatDate(dueDate)}
          </span>
        )}
        
        <button
          onClick={() => setShowDatePicker(!showDatePicker)}
          className="p-1 text-[#7a7a70] hover:text-[#1f1f1f] hover:bg-[#f5f5ee] rounded-md transition"
          title="Definir data"
        >
          <CalendarIcon className="size-4" />
        </button>

        {showDatePicker && (
          <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-[#d8d8cc] shadow-[0_8px_24px_rgba(31,31,31,0.12)] rounded-lg p-3 w-64">
            <form onSubmit={handleDateSubmit} className="flex flex-col gap-3">
              <label className="text-sm font-semibold text-[#1f1f1f]">Prazo da Tarefa</label>
              <input 
                type="date" 
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#d8d8cc] rounded-md focus:outline-none focus:ring-2 focus:ring-[#ffcab3] focus:border-[#ff5a1f]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDatePicker(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#55554f] hover:bg-[#f5f5ee] rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#ff5a1f] hover:bg-[#e64d19] rounded-md"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </NodeViewWrapper>
  );
}
