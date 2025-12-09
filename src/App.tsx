import { useState, useEffect, useRef } from 'react';
import { AnalogTimer } from './components/AnalogTimer';
import { ControlPanel } from './components/ControlPanel';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { TaskGridView } from './components/TaskGridView';
import { TaskCalendarView } from './components/TaskCalendarView';
import { TaskDayModal } from './components/TaskDayModal';
import { ViewSwitcher } from './components/ViewSwitcher';
import { Pagination } from './components/Pagination';
import { clsx } from 'clsx';
import type { Task, ViewMode } from './types';

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // V3.7 Delete Workflow State
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);


  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 6;
  const [modalDate, setModalDate] = useState<string | null>(null);

  // Sorting
  const sortedTasks = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

  const paginatedTasks = (() => {
    if (viewMode === 'calendar') return sortedTasks;
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedTasks.slice(start, start + ITEMS_PER_PAGE);
  })();

  const totalPages = Math.ceil(sortedTasks.length / ITEMS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [viewMode]);

  // Audio Logic (Same as before)
  const playBeep = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);

      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880, ctx.currentTime);
        gain2.gain.setValueAtTime(0.5, ctx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 0.5);
      }, 600);

    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  // V3.9.5 Web Worker for Background Timer
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    // Instantiate worker
    workerRef.current = new Worker(new URL('./workers/timerWorker.ts', import.meta.url), { type: 'module' });

    workerRef.current.onmessage = (e) => {
      if (e.data === 'TICK') {
        setTasks((prevTasks) => {
          // IMPORTANT: We need access to the CURRENT activeTaskId inside this callback.
          // However, state updates in React shouldn't rely on closure stale vars if possible.
          // The tricky part is 'activeTaskId' from closure vs the standard set state pattern.
          // A better approach for the worker is just to trigger the "tick" and let the state update logic find the running task.
          // But we don't know WHICH task is running inside the setState updater unless we check the 'activeTaskId' state...
          // Actually, we can use the SetState callback pattern combined with a Ref for activeTaskId if needed,
          // OR we can trust that the worker only runs when IS_RUNNING is true, and we find the running task in the array.
          // BUT, 'running' status is stored on the task itself!

          // Let's find the task that is 'running' or use the activeTaskIdRef.
          // Since this state update function receives the latest 'prevTasks', we can iterate to find the active running task.
          return prevTasks.map(t => {
            // We could also check t.id === activeTaskId if we had a ref, but checking logic is safer:
            // Actually, we must use activeTaskId state... but it might be stale in this closure?
            // No! The worker is 'onmessage' event. This function is defined ONCE in useEffect?
            // If we define onmessage once, 'activeTaskId' will be stale (initial null).
            // WE NEED TO USE A REF FOR ACTIVE TASK ID to access it inside the stable onmessage handler!
            return t;
          });
        });
      }
    };

    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  // Sync activeTaskId to a Ref so the Worker callback can see it
  const activeTaskIdRef = useRef<string | null>(null);
  useEffect(() => {
    activeTaskIdRef.current = activeTaskId;
  }, [activeTaskId]);

  // Handle Worker Message Logic properly (Redefining handler to access state? No, avoid re-attaching worker)
  // BETTER APPROACH: Use a separate useEffect to handle the "Tick" logic, trigged by a message? No.
  // STANDARD APPROACH: The 'onmessage' handler needs access to the latest state.
  // We can use a ref for the entire TASKS list? No, that's heavy.
  // We can use the 'setTasks' functional update which ALWAYS has the latest tasks.
  // We just need to know WHICH task to update. activeTaskIdRef solves this.

  useEffect(() => {
    if (workerRef.current) {
      workerRef.current.onmessage = (e) => {
        if (e.data === 'TICK') {
          setTasks(prevTasks => {
            const currentActiveId = activeTaskIdRef.current;
            if (!currentActiveId) return prevTasks;

            return prevTasks.map(t => {
              if (t.id === currentActiveId) {
                if (t.remainingSeconds <= 1) {
                  if (t.status !== 'completed') {
                    playBeep();
                  }
                  return { ...t, remainingSeconds: 0, status: 'completed' };
                }
                return { ...t, remainingSeconds: t.remainingSeconds - 1, status: 'running' };
              }
              return t;
            });
          });
        }
      };
    }
  }, []); // Bind once. The Ref inside will be fresh.

  useEffect(() => {
    if (isRunning && activeTaskId) {
      workerRef.current?.postMessage('START');
    } else {
      workerRef.current?.postMessage('STOP');
    }
  }, [isRunning, activeTaskId]);

  // Move activeTask declaration up so it can be used in the effect
  const activeTask = sortedTasks.find(t => t.id === activeTaskId);
  const timeLeft = activeTask ? activeTask.remainingSeconds : 0;

  // V3.8 Timer Protection: Auto-Stop on Completion
  useEffect(() => {
    if (activeTask?.status === 'completed' && isRunning) {
      setIsRunning(false);
    }
  }, [activeTask, isRunning]);

  const handleCreateClick = () => {
    if (deleteMode) setDeleteMode(false);
    setEditingTask(null);
    setIsCreating(true);
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'createdAt'>, isUpdate?: boolean) => {
    if (isUpdate && editingTask) {
      setTasks(prev => prev.map(t => t.id === editingTask.id ? {
        ...t,
        ...taskData,
        remainingSeconds: taskData.remainingSeconds
      } : t));
      setIsCreating(false);
      setEditingTask(null);
    } else {
      const newTask: Task = {
        ...taskData,
        id: crypto.randomUUID(),
        createdAt: Date.now(),
        status: 'pending',
        remainingSeconds: taskData.remainingSeconds,
      };

      // V3.8 Timer Protection: "No Hijacking"
      if (isRunning && activeTaskId) {
        // If timer is running: Add quietly to top in 'pending' state.
        // Do NOT pause active task. Do NOT switch context.
        setTasks((prev) => [newTask, ...prev]);
      } else {
        // If timer is idle: Add and Start (Standard behavior)
        setTasks((prev) => [newTask, ...prev.map(t => t.id === activeTaskId ? { ...t, status: 'paused' as const } : t)]);
        setActiveTaskId(newTask.id);
        setIsRunning(true);
      }

      setViewMode('list');
      setIsCreating(false);
    }
  };

  // V3.7: 2-Step Delete Workflow
  const handleDeleteClick = () => {
    // If in Calendar, ignore
    if (viewMode === 'calendar') return;

    if (deleteMode) {
      // Step 2: Confirm Delete if items selected OR Cancel mode if none
      if (selectedTaskIds.size > 0) {
        // Perform Delete
        setTasks((prev) => prev.filter(t => !selectedTaskIds.has(t.id)));
        if (activeTaskId && selectedTaskIds.has(activeTaskId)) {
          setActiveTaskId(null);
          setIsRunning(false);
        }
        setSelectedTaskIds(new Set());
        setDeleteMode(false); // Exit mode after delete
      } else {
        // Just Cancel
        setDeleteMode(false);
      }
    } else {
      // Step 1: Activate Mode
      setDeleteMode(true);
    }
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
      setIsRunning(false);
    }
  };

  const handleTaskSwitch = (id: string, date?: string) => {
    if (id === 'DAY_CLICK' && date) {
      setModalDate(date);
      return;
    }

    // If in delete mode, clicking a task selects it (handled in TaskList, but here we handle context switch)
    // Actually TaskList handles selection via onToggleSelect IF in delete mode.
    // So this 'handleTaskSwitch' is only called when NOT doing delete logic in component? 
    // We'll update TaskList to call onToggleSelect if deleteMode.

    const targetTask = tasks.find(t => t.id === id);
    if (!targetTask) return;

    if (activeTaskId && activeTaskId !== id) {
      setTasks(prev => prev.map(t =>
        (t.id === activeTaskId && t.status !== 'completed')
          ? { ...t, status: 'paused' }
          : t
      ));
    }

    setActiveTaskId(id);

    if (targetTask.status === 'completed') {
      setIsRunning(false);
    } else {
      setIsRunning(true);
    }
    setModalDate(null);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsCreating(true);
  };

  const handleTaskUpdate = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const toggleSelectTask = (id: string) => {
    const next = new Set(selectedTaskIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedTaskIds(next);
  };

  const toggleTimer = () => {
    const task = tasks.find(t => t.id === activeTaskId);
    if (task && task.status === 'completed') return;
    if (activeTaskId && timeLeft > 0) setIsRunning(!isRunning);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4 font-inter text-gray-900 selection:bg-black selection:text-white overflow-y-scroll">
      {/* 
         V3.9 Layout Alignment Fix:
         - Changed max-w-xl to max-w-md to strictly match the TaskList's width (which was max-w-md).
         - This ensures the Clock, Controls, and List all share the exact same vertical axis and max-width.
      */}
      <div className="w-full max-w-md flex flex-col items-center gap-8">

        {/* Timer Section */}
        <div className="relative group cursor-pointer" onClick={toggleTimer}>
          <div className="absolute inset-0 bg-white/30 blur-3xl rounded-full" />
          <AnalogTimer
            timeLeftSeconds={timeLeft}
            className="z-10 bg-white rounded-[3rem] shadow-2xl p-8 border border-gray-100 transition-all duration-500 scale-95 sm:scale-100"
          />
          {/* Pause/Resume Overlay */}
          <div className={clsx(
            "absolute inset-0 flex items-center justify-center z-20 transition-opacity duration-300 pointer-events-none",
            !isRunning && timeLeft > 0 ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          )}>
            {timeLeft > 0 && (
              <div className="bg-black/80 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md">
                {isRunning ? "Pause" : "Resume"}
              </div>
            )}
            {timeLeft === 0 && activeTaskId && tasks.find(t => t.id === activeTaskId)?.status === 'completed' && (
              <div className="bg-green-500/90 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-md shadow-lg animate-pulse">
                Completed!
              </div>
            )}
          </div>
        </div>

        {/* Controls Stack: Unified Gap & Center Alignment */}
        <div className="w-full flex flex-col items-center gap-4 z-20">
          {/* Control Panel */}
          <ControlPanel
            onCreateClick={handleCreateClick}
            onDeleteClick={handleDeleteClick}
            isDeleteMode={deleteMode}
          />

          {/* View Switcher */}
          <ViewSwitcher currentMode={viewMode} onModeChange={setViewMode} />
        </div>

        {/* Content Area */}
        <div className="w-full flex flex-col items-center gap-4 min-h-[400px] relative">

          <div className="w-full transition-all duration-500 ease-in-out px-1">
            {viewMode === 'list' && (
              <TaskList
                tasks={paginatedTasks}
                activeTaskId={activeTaskId}
                selectedTaskIds={selectedTaskIds}
                isDeleteMode={deleteMode} // Pass Delete Mode!
                onToggleSelect={toggleSelectTask} // Pass toggle handler!
                onTaskClick={handleTaskSwitch}
                onUpdateTask={handleTaskUpdate}
                onDeleteTask={handleDeleteTask}
                onEditTask={handleEditTask}
              />
            )}
            {viewMode === 'grid' && (
              <TaskGridView
                tasks={paginatedTasks}
                activeTaskId={activeTaskId}
                onTaskClick={handleTaskSwitch}
              />
            )}
            {viewMode === 'calendar' && (
              <TaskCalendarView
                tasks={sortedTasks}
                onTaskClick={handleTaskSwitch}
              />
            )}
          </div>

          {viewMode !== 'calendar' && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}

          {modalDate && (
            <TaskDayModal
              date={modalDate}
              tasks={sortedTasks.filter(t => t.date === modalDate)}
              onClose={() => setModalDate(null)}
              onTaskClick={handleTaskSwitch}
            />
          )}
        </div>
      </div>

      {/* 
         V3.9.2 Form Polish:
         Moved TaskForm to a fixed overlay at the root level.
         This ensures it is vertically centered on the screen regardless of scroll position.
       */}
      {/* Footer */}
      <footer className="w-full text-center mt-auto py-8 text-[10px] text-gray-500 font-light tracking-[0.2em] uppercase opacity-70 hover:opacity-100 transition-opacity">
        <div className="flex flex-col gap-1.5">
          <p>&copy; rootgrowth</p>
          <p className="text-[9px] text-gray-400">producer benjamin_swan</p>
        </div>
      </footer>

      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity"
            onClick={() => { setIsCreating(false); setEditingTask(null); }}
          />

          {/* Form Container */}
          <div className="relative z-10 w-full max-w-sm">
            <TaskForm
              initialData={editingTask || undefined}
              onSave={handleSaveTask}
              onCancel={() => { setIsCreating(false); setEditingTask(null); }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
