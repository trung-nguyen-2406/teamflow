import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TasksPage } from './pages/TaskPage';
import { CalendarView } from './components/calendar/CalendarView';
import { DashboardPage } from './pages/DashboardPage';

import {Sidebar} from "./components/common/SideBar";
import {HomePage} from './pages/HomePage'; 
import { SettingsPage } from './pages/SettingsPage';
import { InfoPage } from './pages/InfoPage';
import { TeamPage } from './pages/TeamPage';
import SearchModal from './components/search/SearchModal';


const queryClient = new QueryClient();

const App: React.FC = () => {
  const [searchOpen, setSearchOpen] = React.useState(false);
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="flex ">
          <Sidebar onOpenSearch={() => setSearchOpen(true)} />
          <div className="flex-1 bg-neutral-950 min-h-screen text-white">
            <Routes>
              <Route path="/" element={<HomePage />} />       
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/calendar" element={<CalendarView />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/team" element={<TeamPage />} />
              <Route path="/info" element={<InfoPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </div>
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
          />
        </div>
      </Router>
    </QueryClientProvider>
  );
};

export default App;