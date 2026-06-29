"use client";

import { useState, useEffect } from "react";
import { AppHeader } from "@/components/AppHeader";
import { Sidebar } from "@/components/Sidebar";
import { getAllTasks, createTask, updateTask, type Task } from "@/lib/db/tasks";
import { getProjects } from "@/lib/db/projects";
import type { Project } from "@/types/project";
import { Check, Plus, X, Calendar as CalendarIcon, Clock, MoreHorizontal } from "lucide-react";

export function CalendarShell() {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");

  useEffect(() => {
    async function loadData() {
      try {
        const [loadedTasks, loadedProjects] = await Promise.all([
          getAllTasks(),
          getProjects()
        ]);
        setTasks(loadedTasks);
        setProjects(loadedProjects);
      } catch (err) {
        console.error("Error loading calendar data", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Month view calculations
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

  const monthDays = [];
  for (let i = 0; i < firstDayOfMonth; i++) {
    monthDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    monthDays.push(new Date(currentDate.getFullYear(), currentDate.getMonth(), i));
  }
  while (monthDays.length % 7 !== 0) {
    monthDays.push(null);
  }

  // Week view calculations
  const currentDayOfWeek = currentDate.getDay();
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(currentDate.getDate() - currentDayOfWeek);
  
  const weekDays = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    weekDays.push(d);
  }

  const daysToRender = viewMode === 'month' ? monthDays : weekDays;

  const navigateNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    } else {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 7));
    }
  };

  const navigatePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    } else {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() - 7));
    }
  };

  const handleDayClick = (date: Date | null) => {
    if (!date) return;
    setSelectedDate(date);
    setNewTaskTitle("");
    if (projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
    setIsModalOpen(true);
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedProjectId || !newTaskTitle.trim()) return;

    try {
      // YYYY-MM-DD format
      const dateStr = selectedDate.toISOString().split('T')[0];
      const newTask = await createTask({
        project_id: selectedProjectId,
        title: newTaskTitle.trim(),
        is_completed: false,
        due_date: dateStr,
      });
      setTasks([newTask, ...tasks]);
      setIsModalOpen(false);
    } catch (err) {
      console.error("Failed to create task", err);
      alert("Erro ao criar a tarefa.");
    }
  };

  const handleToggleTask = async (e: React.MouseEvent, task: Task) => {
    e.stopPropagation();
    try {
      const updated = await updateTask(task.id, { is_completed: !task.is_completed });
      setTasks(tasks.map(t => t.id === task.id ? updated : t));
    } catch (err) {
      console.error("Failed to toggle task", err);
    }
  };

  const monthNames = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  return (
    <div className="flex min-h-screen bg-[#f5f5ee] text-[#1f1f1f]">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader />

        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <section className="rounded-[12px] border border-[#d8d8cc] bg-white px-5 py-6 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a7a70]">
                  Workspace
                </p>
                <h1 className="mt-3 text-[28px] font-bold tracking-tight text-[#1f1f1f] sm:text-[34px]">
                  Calendário
                </h1>
                <p className="mt-3 text-base leading-7 text-[#55554f]">
                  Acompanhe seus eventos, prazos e tarefas de cada projeto.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex bg-[#f1f1e8] rounded-md p-0.5 border border-[#d8d8cc]">
                  <button
                    onClick={() => setViewMode('month')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'month' ? 'bg-white shadow-sm text-[#1f1f1f]' : 'text-[#7a7a70] hover:text-[#1f1f1f]'}`}
                  >
                    Mês
                  </button>
                  <button
                    onClick={() => setViewMode('week')}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'week' ? 'bg-white shadow-sm text-[#1f1f1f]' : 'text-[#7a7a70] hover:text-[#1f1f1f]'}`}
                  >
                    Semana
                  </button>
                </div>
                <div className="w-px h-6 bg-[#d8d8cc] mx-2"></div>
                <button 
                  onClick={navigatePrev}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
                >
                  Anterior
                </button>
                <span className="min-w-[140px] text-center text-lg font-bold text-[#1f1f1f] capitalize">
                  {viewMode === 'month' 
                    ? `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
                    : `Semana de ${startOfWeek.getDate()} ${monthNames[startOfWeek.getMonth()].substring(0,3)}`}
                </span>
                <button 
                  onClick={navigateNext}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-[#d8d8cc] bg-white px-3 text-sm font-medium text-[#1f1f1f] transition hover:bg-[#f5f5ee] focus:outline-none focus:ring-2 focus:ring-[#ffcab3]"
                >
                  Próximo
                </button>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <div className="rounded-[12px] border border-[#d8d8cc] bg-white overflow-hidden shadow-sm">
              <div className="grid grid-cols-7 border-b border-[#d8d8cc] bg-[#fbfbf5]">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d, idx) => (
                  <div 
                    key={d} 
                    className={`px-2 py-3 text-center text-sm font-semibold text-[#55554f] ${idx < 6 ? 'border-r border-[#d8d8cc]' : ''}`}
                  >
                    {d}
                  </div>
                ))}
              </div>
              
              <div className={`grid grid-cols-7 ${viewMode === 'week' ? 'auto-rows-[400px]' : 'auto-rows-[140px]'}`}>
                {daysToRender.map((date, i) => {
                  const isToday = date && 
                                  date.getDate() === today.getDate() && 
                                  date.getMonth() === today.getMonth() && 
                                  date.getFullYear() === today.getFullYear();
                  
                  const isLastInRow = (i + 1) % 7 === 0;
                  const isLastRow = i >= daysToRender.length - 7;
                  
                  let dayTasks: Task[] = [];
                  if (date) {
                    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                    dayTasks = tasks.filter(t => t.due_date === dateStr);
                  }
                  
                  return (
                    <div 
                      key={i} 
                      onClick={() => handleDayClick(date)}
                      className={`p-2 transition group relative ${date ? 'cursor-pointer hover:bg-[#fbfbf5]' : 'bg-[#fcfcf9]'}
                        ${!isLastInRow ? 'border-r border-[#d8d8cc]' : ''} 
                        ${!isLastRow ? 'border-b border-[#d8d8cc]' : ''}
                      `}
                    >
                      {date && (
                        <div className="flex flex-col h-full">
                          <div className="flex items-center justify-between">
                            <span 
                              className={`inline-flex size-7 items-center justify-center rounded-full text-sm font-medium
                                ${isToday ? 'bg-[#ff5a1f] text-white shadow-sm' : 'text-[#55554f]'}
                              `}
                            >
                              {date.getDate()}
                            </span>
                            <span className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-[#9a9a8f] hover:text-[#1f1f1f]">
                              <Plus className="size-4" />
                            </span>
                          </div>
                          
                          <div className="mt-1 flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                            {dayTasks.map(task => (
                              <div 
                                key={task.id}
                                onClick={(e) => { e.stopPropagation(); /* could open task details */ }}
                                className={`flex items-start gap-1.5 p-1.5 rounded-md text-xs border ${task.is_completed ? 'bg-[#f5f5ee] border-transparent opacity-60' : 'bg-white border-[#e4e4d8] shadow-sm'}`}
                              >
                                <button 
                                  onClick={(e) => handleToggleTask(e, task)}
                                  className={`mt-0.5 flex-shrink-0 size-3.5 rounded-[4px] border flex items-center justify-center transition-colors ${task.is_completed ? 'bg-[#ff5a1f] border-[#ff5a1f] text-white' : 'border-[#d8d8cc] bg-white hover:border-[#ff5a1f]'}`}
                                >
                                  {task.is_completed && <Check className="size-2.5" strokeWidth={3} />}
                                </button>
                                <div className="flex-1 min-w-0 flex flex-col">
                                  <span className={`truncate font-medium ${task.is_completed ? 'line-through text-[#7a7a70]' : 'text-[#1f1f1f]'}`}>
                                    {task.title}
                                  </span>
                                  {task.projects && (
                                    <div className="flex items-center gap-1 mt-0.5">
                                      {task.projects.logo_url ? (
                                        <img src={task.projects.logo_url} alt="" className="size-3 rounded-sm object-cover" />
                                      ) : (
                                        <div className="size-3 rounded-sm bg-[#e4e4d8] flex items-center justify-center text-[8px] font-bold text-[#55554f]">
                                          {task.projects.name.charAt(0).toUpperCase()}
                                        </div>
                                      )}
                                      <span className="text-[10px] text-[#7a7a70] truncate">{task.projects.name}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      </div>

      {isModalOpen && selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-[#e4e4d8]">
            <div className="flex items-center justify-between border-b border-[#e4e4d8] px-6 py-4 bg-[#fbfbf5]">
              <h2 className="text-lg font-bold text-[#1f1f1f] flex items-center gap-2">
                <CalendarIcon className="size-5 text-[#ff5a1f]" />
                Nova Tarefa
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 text-[#7a7a70] hover:bg-[#e4e4d8] hover:text-[#1f1f1f] transition"
              >
                <X className="size-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateTask} className="p-6">
              <div className="mb-5">
                <label className="mb-1.5 block text-sm font-semibold text-[#55554f]">
                  O que precisa ser feito?
                </label>
                <input 
                  type="text" 
                  autoFocus
                  required
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  className="w-full rounded-lg border border-[#d8d8cc] bg-white px-3 py-2 text-[#1f1f1f] outline-none transition focus:border-[#ff5a1f] focus:ring-1 focus:ring-[#ff5a1f]"
                  placeholder="Ex: Gravar vídeo pro YouTube"
                />
              </div>

              <div className="mb-6 flex gap-4">
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-semibold text-[#55554f]">
                    Projeto
                  </label>
                  <select 
                    required
                    value={selectedProjectId}
                    onChange={e => setSelectedProjectId(e.target.value)}
                    className="w-full rounded-lg border border-[#d8d8cc] bg-white px-3 py-2 text-[#1f1f1f] outline-none transition focus:border-[#ff5a1f] focus:ring-1 focus:ring-[#ff5a1f]"
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex-1">
                  <label className="mb-1.5 block text-sm font-semibold text-[#55554f]">
                    Data
                  </label>
                  <div className="flex w-full items-center gap-2 rounded-lg border border-[#e4e4d8] bg-[#fbfbf5] px-3 py-2 text-[#55554f]">
                    <Clock className="size-4" />
                    <span className="text-sm">
                      {selectedDate.toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-[#55554f] hover:bg-[#f5f5ee] transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="rounded-lg bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e64d19] transition shadow-sm"
                >
                  Adicionar Tarefa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Global CSS for scrollbar inside calendar */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e4e4d8;
          border-radius: 10px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background: #d8d8cc;
        }
      `}} />
    </div>
  );
}
