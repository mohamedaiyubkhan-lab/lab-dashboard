
import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FlaskConical,
  TestTube,
  Users,
  FileCheck,
  FileBarChart,
  UserCog,
  Activity
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Sample Management", path: "/samples", icon: TestTube },
  { name: "Test Management", path: "/tests", icon: FlaskConical },

  { name: "Test Results", path: "/results", icon: FileCheck },
  { name: "Lab Reports", path: "/reports", icon: FileBarChart },
  { name: "Staff Management", path: "/staff", icon: UserCog }
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Activity size={25} />
        </div>
        <div>
          <h2>LabCare</h2>
          <span>Management System</span>
        </div>
      </div>

      <div className="sidebar-label">MAIN MENU</div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-footer-icon">
          <FlaskConical size={20} />
        </div>
        <div>
          <strong>LabCare System</strong>
          <span>Version 1.0.0</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
