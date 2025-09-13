import React, {  useMemo, useState } from "react";
import TeamSidebar from "../components/team/TeamSidebar";
import TeamCalendar from "../components/team/TeamCalendar";
import { CheckCircle, PlusCircle } from "lucide-react";
import type { TTask, Team, Member } from "../types";

function id() {
  return Math.random().toString(36).slice(2, 9);
}

// Mock team
const MOCK_TEAMS: Team[] = [
  { id: "qwertyuiop", name: "Media", cover: undefined, description: "Media team" },
  { id: "asdfghjkl", name: "Product", cover: undefined, description: "Product team" },
  { id: "zxcvbnmmmmmm", name: "Design", cover: undefined, description: "Design team" },
];

// Mock members
const MOCK_MEMBERS: Member[] = [
  { id: "1", name: "You", teams: [MOCK_TEAMS[0].id], role: "PM" },
  { id: "member-2", name: "Naver", teams: [MOCK_TEAMS[0].id], role: "Designer" },
  { id: "member-3", name: "Hackathoner", teams: [MOCK_TEAMS[1].id], role: "Engineer" },
];

// Mock tasks
const INITIAL_MOCK_TASKS: TTask[] = [
  { id: id(), title: "Prepare weekly sync notes", description: "Write meeting agenda and updates", assigneeId: "1", status: "todo", priority: "medium", tags: ["notes"], createdAt: new Date().toISOString(), updatedAt: undefined, teamId: MOCK_TEAMS[0].id, } as TTask, { id: id(), title: "Design review for onboarding", description: "Review screens and provide feedback", assigneeId: "member-2", status: "in-progress", priority: "high", tags: ["design"], createdAt: new Date().toISOString(), updatedAt: undefined, teamId: MOCK_TEAMS[0].id, assignedBy: "1", accepted: true, } as TTask, 
  { id: id(), title: "Fix authentication bug", description: "Investigate token refresh issue", assigneeId: "1", status: "done", priority: "high", tags: ["bug"], createdAt: new Date().toISOString(), updatedAt: undefined, teamId: MOCK_TEAMS[0].id, assignedBy: "member-2", accepted: true, } as TTask, 
  { id: id(), title: "Write onboarding docs", description: "Add quick start docs for new hires", assigneeId: "member-3", status: "todo", priority: "low", tags: ["docs"], createdAt: new Date().toISOString(), updatedAt: undefined, teamId: MOCK_TEAMS[1].id, } as TTask, 
  { id: id(), title: "Pending: accept budget task", description: "Please accept to take ownership", assigneeId: "1", status: "todo", priority: "medium", tags: ["finance"], createdAt: new Date().toISOString(), updatedAt: undefined, teamId: MOCK_TEAMS[0].id, assignedBy: "member-2", } as TTask,
];

export const TeamPage: React.FC = () => {
  

  const [teams] = useState<Team[]>(MOCK_TEAMS);
  const [members] = useState<Member[]>(MOCK_MEMBERS);
  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0].id);

  const [currentMemberId, setCurrentMemberId] = useState<string>(members[0].id);
  const [tasks, setTasks] = useState<TTask[]>(INITIAL_MOCK_TASKS);
  
  
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  const selectedTeam = teams.find((t) => t.id === selectedTeamId)!;

  const teamTasks = useMemo(() => tasks.filter((t) => t.teamId === selectedTeamId), [tasks, selectedTeamId]);

  const assignedToYouPending = useMemo(
    () => teamTasks.filter((t) => t.assigneeId === currentMemberId && t.status === "todo" && t.accepted !== true),
    [teamTasks, currentMemberId]
  );
  const yourActive = useMemo(
    () => teamTasks.filter((t) => t.assigneeId === currentMemberId && (t.status === "todo" || t.status === "in-progress") && t.accepted !== false),
    [teamTasks, currentMemberId]
  );
  const yourDone = useMemo(() => teamTasks.filter((t) => t.assigneeId === currentMemberId && t.status === "done"), [teamTasks, currentMemberId]);

  const assignedByYou = useMemo(() => teamTasks.filter((t) => t.assignedBy === currentMemberId), [teamTasks, currentMemberId]);

  const acceptTask = (taskId: string) => {
    setTasks((s) => s.map((t) => (t.id === taskId ? { ...t, accepted: true, updatedAt: new Date().toISOString() } : t)));
  };

  const startTask = (taskId: string) =>
    setTasks((s) => s.map((t) => (t.id === taskId ? { ...t, status: "in-progress", updatedAt: new Date().toISOString() } : t)));

  const markDone = (taskId: string) =>
    setTasks((s) => s.map((t) => (t.id === taskId ? { ...t, status: "done", updatedAt: new Date().toISOString() } : t)));

  

  return (
    <div className="min-h-screen bg-bg text-neutral-50 flex text-xs">

      <TeamSidebar teams={teams} selected={selectedTeamId} onSelect={setSelectedTeamId} isExpanded={sidebarExpanded} onToggle={() => setSidebarExpanded(!sidebarExpanded)} />

        {/* main content area */}
      <div className={`flex-1 w-screen lg:px-20 xl:px-60 pl-12 ${sidebarExpanded ? "pr-64" : ""} transition-all duration-300`}>
        <div className="mx-auto px-6 sm:px-12 lg:px-24 py-10 ">
          
                <div className="flex items-start gap-6">
                
                <div className="flex-1 min-w-0">
                    {/* banner */}
                    <div className="rounded-md overflow-hidden shadow-sm mb-6">
                    <div className="relative h-36 bg-neutral-800">
                        
                        <div className="w-full h-full bg-neutral-900" />
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className="absolute bottom-4 left-6">
                        <h1 className="text-2xl font-bold tracking-tight">{selectedTeam.name}</h1>
                        <p className="text-xs text-neutral-500 mt-1">Team • mock preview</p>
                        </div>
                    </div>
                    </div>

                    {/* account switcher */}
                    <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                        

                        <div className="flex items-center gap-2">
                        <label className="text-xs text-red-300">Act as (mock users):</label>
                        <select
                            value={currentMemberId}
                            onChange={(e) => setCurrentMemberId(e.target.value)}
                            className="rounded-md bg-neutral-800 px-2 py-1 text-sm"
                        >
                            {members.map((m) => (
                            <option key={m.id} value={m.id}>
                                {m.name}
                            </option>
                            ))}
                        </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                        
                        className="flex items-center gap-2 px-3 py-2 rounded-md border !border-border !bg-neutral-800 hover:!bg-neutral-700 text-xs !transition-colors"
                        >
                        <PlusCircle size={16} /> Add Task
                        </button>
                    </div>
                    </div>

                    {/* main columns */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    
                    <section>
                        <h3 className="text-xs font-semibold text-neutral-400 mb-2">Assigned to you</h3>
                        <div className="space-y-2">
                        {assignedToYouPending.length === 0 ? (
                            <div className="text-neutral-500 italic p-3 rounded-md bg-neutral-900 border border-border">No pending tasks</div>
                        ) : (
                            assignedToYouPending.map((t) => (
                            <div key={t.id} className="text-sm p-3 rounded-md bg-neutral-800 border border-border flex items-center justify-between">
                                <div className="min-w-0">
                                <div className="font-medium truncate">{t.title}</div>
                                <div className="text-xs text-neutral-500">{t.description}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => acceptTask(t.id)} className="!text-xs !text-neutral-500 hover:!text-neutral-50 hover:!underline px-2 py-1 !rounded-md !border !border-border hover:!border-neutral-700 !bg-transparent !transition-all">Accept</button>
                                </div>
                            </div>
                            ))
                        )}
                        </div>
                    </section>

                    <section>
                        <h3 className="text-xs font-semibold text-neutral-400 mb-2">Your active tasks</h3>
                        <div className="space-y-2">
                        {yourActive.length === 0 ? (
                            <div className="text-neutral-500 italic p-3 rounded-md bg-neutral-900 border border-border">No active tasks — enjoy the flex time 🎉</div>
                        ) : (
                            yourActive.map((t) => (
                            <div key={t.id} className="p-3 rounded-md bg-neutral-800 border border-border flex items-center justify-between">
                                <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <div className="text-sm font-medium truncate">{t.title}</div>
                                    
                                </div>
                                <div className="text-xs text-neutral-400">{t.description}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {t.status === "todo" && <button onClick={() => startTask(t.id)} className="!px-3 !py-2 text-xs text-neutral-500 !bg-transparent hover:text-neutral-50 rounded-md border focus:!outline-none !border-border hover:!border-neutral-700 hover:!underline !transition-all">Start</button>}
                                <button onClick={() => markDone(t.id)} className="!px-3 !py-2 text-xs text-neutral-500 !bg-transparent hover:text-neutral-50 rounded-md border focus:!outline-none !border-border hover:!border-neutral-700 hover:!underline !transition-all">Done</button>
                                </div>
                            </div>
                            ))
                        )}
                        </div>
                    </section>

                    {/* Done */}
                    <section>
                        <h3 className="text-sm font-semibold text-neutral-400 mb-2">Done</h3>
                        <div className="space-y-2">
                        {yourDone.length === 0 ? (
                            <div className="text-neutral-500 italic p-3 rounded-md bg-neutral-900 border border-border">Nothing finished — yet 😉</div>
                        ) : (
                            yourDone.map((t) => (
                            <div key={t.id} className="p-3 rounded-md bg-neutral-800 border border-border flex items-center justify-between">
                                <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <CheckCircle size={14} className="text-neutral-50" />
                                    <div className="font-medium truncate line-through text-neutral-400">{t.title}</div>
                                </div>
                                <div className="text-xs text-neutral-400">{t.description}</div>
                                </div>
                                <div className="text-xs text-neutral-400">✓</div>
                            </div>
                            ))
                        )}
                        </div>
                    </section>
                    </div>

                    <div className="mt-6 rounded-md border border-border bg-neutral-900 p-4">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold">Tasks you assigned</h4>
                        <div className="text-xs text-neutral-400">{assignedByYou.length} total</div>
                    </div>

                    <div className="space-y-2">
                        {assignedByYou.length === 0 ? (
                        <div className="text-neutral-500 italic">You haven't assigned tasks yet — use "Assign task" above.</div>
                        ) : (
                        assignedByYou.map((t) => {
                            const accepted = t.accepted === true;
                            return (
                            <div key={t.id} className="p-2 rounded-md bg-neutral-800 border border-border flex items-center justify-between">
                                <div className="min-w-0">
                                <div className="font-medium truncate">{t.title}</div>
                                <div className="text-xs text-neutral-400">{t.assigneeId ? `Assigned to ${t.assigneeId}` : "Unassigned"}</div>
                                </div>
                                <div className="text-xs">
                                {accepted ? (<span className="text-green-400">Accepted</span>) : (<span className="text-neutral-400">Pending</span>)}
                                </div>
                            </div>
                            );
                        })
                        )}
                    </div>
                    </div>

                    <div className="mt-6">
                    <h4 className="text-sm font-semibold text-neutral-400 mb-2">Team calendar (mock)</h4>
                        <TeamCalendar tasks={teamTasks} />
                    </div>
                </div>

                

                
                </div>

            
            </div>
            </div>
        </div>
      
    
  );
};

export default TeamPage;
