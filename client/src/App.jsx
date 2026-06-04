import React from 'react';
import { BrowserRouter as Router, useRoutes } from 'react-router-dom';
import { clientRoutes } from './routes/clientRoutes';
import ChatWidget from './components/ChatWidget'; // Import ChatWidget

const AppRoutes = () => {
  return useRoutes(clientRoutes);
};

function App() {
  return (
    <Router>
      <div className="flex flex-col h-screen w-full bg-gray-50">
        <AppRoutes />
        <ChatWidget /> {/* Add ChatWidget here */}
      </div>
    </Router>
  );
}

export default App;