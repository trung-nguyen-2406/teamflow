import React from "react";
import { motion } from "framer-motion";
import { useSearch } from "../../hooks/useSearch";

type Props = {
  open: boolean;
  onClose: () => void;
};

export const SearchModal: React.FC<Props> = ({ open, onClose }) => {
  const { query, setQuery, results, loading } = useSearch();

  if (!open) return null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -50, opacity: 0 }}
        className="relative z-10 w-full max-w-lg rounded-xl bg-neutral-900 p-4 shadow-lg"
      >
        <input
          autoFocus
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Currently a dummy search, no result rendering yet..."
          className="w-full rounded-md bg-neutral-800 px-3 py-2 text-white focus:outline-none"
        />
        <div className="mt-3 max-h-80 overflow-y-auto">
          {loading && <p className="text-neutral-400">Searching...</p>}
          {!loading && results.length === 0 && query.length > 0 && (
            <p className="text-neutral-500">No results found</p>
          )}
          {results.map((r, idx) => (
            <div
              key={idx}
              className="rounded-md p-2 hover:bg-neutral-700 cursor-pointer"
            >
              <p className="text-sm">
                {r.type === "task" ? r.item.title : r.item.name}
              </p>
              <p className="text-xs text-neutral-400">{r.type}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};
export default SearchModal;