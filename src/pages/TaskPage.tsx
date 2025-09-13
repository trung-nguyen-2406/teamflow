import React, { useState } from "react";
import { PlusCircle, Plus } from "lucide-react";
import { useTasks, useCreateTask, useDeleteTask, useUpdateTask } from "../hooks/useTasks";
import { TaskList } from "../components/tasks/TaskList";
import { TaskForm } from "../components/tasks/TaskForm";
import type { Task } from "../types";

export const TasksPage: React.FC = () => {
  const { data: tasks = [], isLoading, error } = useTasks();
  const createTask = useCreateTask();
  const deleteTask = useDeleteTask();
  const updateTask = useUpdateTask();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleSubmit = (task: Partial<Task>) => {
    createTask.mutate(task);
  };

  return (
    
    <div className="w-screen min-h-screen bg-bg text-neutral-50 
      py-16 md:py-16 px-40 sm:px-28 md:px-48 lg:px-64 xl:px-88 text-sm">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-semibold">To-do List</h1>
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center gap-2 px-3 py-2 rounded-md border !border-border !bg-neutral-800 hover:!bg-neutral-700 text-xs !transition-colors"
        >
          <PlusCircle size={16} /> Add Task
        </button>
      </header>

      {/* Task Form Modal */}
      {isFormOpen && (
        <TaskForm
          onSubmit={handleSubmit}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      {/* Content */}
      {isLoading && <p>Loading...</p>}
      {error && <p>Error loading tasks</p>}
      {!isLoading && !error && (
        <TaskList
          tasks={tasks}
          onEdit={(id, updates) => updateTask.mutate({ id, updates })}
          onDelete={(id) => deleteTask.mutate(id)}
        />
      )}

      <button
        onClick={() => setIsFormOpen(true)}
        className="text-neutral-500 fixed bottom-8 right-8 flex items-center justify-center w-12 h-12 !rounded-full !bg-neutral-800 hover:!text-neutral-50 hover:!border-none !border-border shadow-lg transition"
      >
        <Plus size={20} />
      </button>
    </div>
    
  );
};
