import React, { useState } from "react";
import {
  Home,
  Calendar,
  LayoutDashboard,
  Users,
  Search,
  RefreshCw,
  List,
  Settings,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { NavLink } from "react-router-dom";

export const Sidebar: React.FC<{ onOpenSearch?: () => void }> = ({ onOpenSearch }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 1500);
  };

  const navItems = [
    { to: "/", icon: <Home size={18} />, label: "Home" },
    { to: "/tasks", icon: <List size={18} />, label: "To-do list" },
    { to: "/calendar", icon: <Calendar size={18} />, label: "Calendar" },
    { to: "/dashboard", icon: <LayoutDashboard size={18} />, label: "Dashboard" },
    { to: "/team", icon: <Users size={18} />, label: "Teams (mock)" },
    // { to: "/search", icon: <Search size={18} />, label: "Search" },
  ];

  const navItemsBottom = [
    { to: "/info", icon: <Info size={18} />, label: "Info" },
    { to: "/settings", icon: <Settings size={18} />, label: "Settings" },
  ];

  return (
    <aside
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      className={`fixed top-6 left-4 z-20 flex flex-col justify-between 
        h-[92vh] bg-neutral-800 shadow-lg transition-all duration-300 
        ${isExpanded ? "w-44 rounded-lg" : "w-12 rounded-2xl"}
      `}
    >
      {/* Top */}
      <div className="flex flex-col items-center py-4 gap-4">
        <div className="w-6 h-6 rounded-full bg-neutral-700 flex items-center justify-center text-white text-xs">
          T
        </div>

        <nav className="flex flex-col mt-2 w-full">
          {navItems.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.to}
              className={({ isActive }) =>
                `
                flex items-center px-3 gap-3 py-2 text-sm
                transition-colors text-nowrap whitespace-nowrap
                ${isExpanded ? "justify-start" : "justify-start"}
                ${
                  isActive
                    ? " !text-neutral-100 hover:bg-neutral-700"
                    : "!text-neutral-400 hover:!text-neutral-100 hover:bg-neutral-700"
                }
                ${isExpanded ? "w-full" : "w-full"}
                
              `
              }
            >
                <motion.span
                  initial={false}
                  animate={{ rotate: isExpanded ? 0 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center justify-center"
                >
                    <span className="flex justify-center w-6">{item.icon}</span>
                </motion.span>
              
                <AnimatePresence>
                {isExpanded && (
                    <motion.span
                    key="label"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.25, type: "spring", stiffness: 600, damping: 30 }}
                    className="text-xs"
                    >
                    {item.label}
                    </motion.span>
                )}
                </AnimatePresence>
            </NavLink>
          ))}
        </nav>
        {/* divider */}
        <div className=" w-full border-neutral-800 border-x-8 h-0.5 bg-neutral-700" />
        {/* Search button */}
        <button
          onClick={onOpenSearch}
          className={`flex items-center gap-3 !px-3 !py-1 w-full rounded-md
            text-neutral-400 hover:text-neutral-100 hover:!border-none focus:!outline-none !bg-neutral-800 !transition-colors !border-none
          `}>
            <motion.span
                initial={false}
                animate={{ rotate: isExpanded ? 0 : 0 }}
                transition={{ duration: 0.25 }}
                className="flex items-center justify-center"
            >
                <span className="flex justify-center w-6"><Search size={16} /></span>
            </motion.span>
            
            <AnimatePresence>
                {isExpanded && (
                    <motion.span
                    key="label"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.25, type: "spring", stiffness: 600, damping: 30 }}
                    className="text-xs"
                    >
                    Search
                    </motion.span>
                )}
            </AnimatePresence>
        </button>

      </div>

        {/* Bot */}
      <div className="flex flex-col py-4">
        <nav className="flex flex-col mt-2 w-full">
          {navItemsBottom.map((item, idx) => (
            <NavLink
              key={idx}
              to={item.to}
              className={({ isActive }) =>
                `
                flex items-center px-3 gap-3 py-2 text-sm
                transition-colors text-nowrap whitespace-nowrap
                ${isExpanded ? "justify-start" : "justify-start"}
                ${
                  isActive
                    ? " !text-neutral-100 hover:bg-neutral-700"
                    : "!text-neutral-400 hover:!text-neutral-100 hover:bg-neutral-700"
                }
                ${isExpanded ? "w-full" : "w-full"}
                
              `
              }
            >
                <motion.span
                  initial={false}
                  animate={{ rotate: isExpanded ? 0 : 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center justify-center"
                >
                    <span className="flex justify-center w-6">{item.icon}</span>
                </motion.span>
              
                <AnimatePresence>
                    {isExpanded && (
                        <motion.span
                        key="label"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.25, type: "spring", stiffness: 600, damping: 30 }}
                        className="text-xs"
                        >
                        {item.label}
                        </motion.span>
                    )}
                </AnimatePresence>
            </NavLink>
          ))}
        </nav>
        <button
          onClick={handleSync}
          className={`flex items-center gap-3 px-3 py-2 w-full text-sm rounded-none
            text-neutral-400 hover:text-neutral-100 hover:!border-none focus:!outline-none !bg-neutral-800 !transition-colors !border-none
            ${isExpanded ? "justify-start" : "justify-start"}
          `}
        >
            <motion.span
                animate={{ x: isExpanded ? -6 : -6}}
                transition={{ duration: 0.25 }}
                className="flex items-center justify-center"
            >
                <span className="flex justify-center w-6 ">
                    {isSyncing ? (<RefreshCw className="animate-spin text-neutral-400" size={16} />) : (<RefreshCw size={16} />)}
                </span>
            </motion.span>
            <AnimatePresence>
                {isExpanded && (
                    <motion.span
                    key="label"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: -5 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.25, type: "spring", stiffness: 600, damping: 30 }}
                    className="text-xs"
                    >
                    Sync
                    </motion.span>
                )}
            </AnimatePresence>
        </button>
      </div>
    </aside>
  );
};
