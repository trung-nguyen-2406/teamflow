import React from "react";
import { Users, PanelRightOpen, PanelRightClose } from "lucide-react";
import type { Team } from "../../types";
import { motion, AnimatePresence } from "framer-motion";


type Props = {
  teams: Team[];
  selected?: string;
  onSelect: (id: string) => void;
  isExpanded: boolean;
  onToggle: () => void;
};

const TeamSidebar: React.FC<Props> = ({ teams, selected, onSelect, isExpanded, onToggle }) => {
  
  return (
    <>
    <AnimatePresence>
      {isExpanded ? (
        <motion.aside
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.3, ease: "easeInOut", type: "spring", stiffness: 400, damping: 30 }}
          className="fixed top-0 right-0 h-screen w-64 bg-bg border-l border-border text-neutral-200 text-xs flex flex-col shadow-lg z-30"
        >

          {/* header */}
          <div className="px-4 py-4 border-b border-border flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-transparent flex items-center justify-center">
              <Users size={16} />
            </div>
            <div>
              <div className="text-sm font-semibold">Your Teams</div>
              <div className="text-neutral-500 text-xs">Select a team to view tasks</div>
            </div>
          </div>

         
          <div className="flex-1 overflow-auto px-2 py-4">

            <ul className="space-y-2">
              {teams.map((t) => {
                const active = t.id === selected;
                return (
                  <li key={t.id}>
                    <button
                      onClick={() => onSelect(t.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md !bg-transparent focus:!outline-none hover:!bg-neutral-800 hover:!border-none !border-none !transition-all
                        ${active ? "!bg-neutral-800 !text-neutral-50" : "hover:!bg-neutral-800 !text-neutral-500"}`}
                    >
                      <div
                        className={`w-8 h-8 flex-shrink-0 rounded-md flex items-center justify-center text-xs font-medium ${
                          active ? "bg-neutral-700" : "bg-neutral-800"
                        }`}
                      >
                        {t.name ? t.name[0].toUpperCase() : <Users size={12} />}
                      </div>

                      <div className="min-w-0">
                        <div
                          className={`text-xs truncate ${
                            active ? "text-neutral-50" : "text-neutral-500"
                          }`}
                        >
                          {t.name}
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* footer */}
          <div className="flex items-center justify-between mb-2 px-4 py-3 border-t border-border text-xs text-neutral-400">
            <span className="text-neutral-500">Manage teams</span>
            <button onClick={onToggle} className="!py-0 !px-0 text-neutral-500 hover:!text-neutral-50 hover:!bg-bg hover:!border-none !border-none !transition-all focus:!outline-none">
              <PanelRightClose size={16} />
            </button>
          </div>
        </motion.aside>) : (
          <motion.button
            key="opener"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            onClick={onToggle}
            className="fixed -bottom-2 right-0 -translate-y-1/2 z-20 !bg-neutral-800 hover:!bg-neutral-700 !text-neutral-50 !p-2 !rounded-l-md !shadow-lg !pr-4 !rounded-r-none hover:border-none !border-border flex items-center gap-2 text-xs active:!border-none focus:!outline-none"
          >
            <PanelRightOpen size={16} />
          </motion.button>
        )}
    </AnimatePresence>
    </>
  );
};

export default TeamSidebar;
