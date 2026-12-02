
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import TestManagement from "./pages/TestManagement";
import SampleManagement from "./pages/SampleManagement";

import TestResults from "./pages/TestResults";
import LabReports from "./pages/LabReports";
import StaffManagement from "./pages/StaffManagement";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-area">
        <Header />

        <main className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tests" element={<TestManagement />} />
            <Route path="/samples" element={<SampleManagement />} />
            
            <Route path="/results" element={<TestResults />} />
            <Route path="/reports" element={<LabReports />} />
            <Route path="/staff" element={<StaffManagement />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
