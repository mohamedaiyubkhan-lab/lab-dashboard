
import React from "react";
import { Bell, Search, UserCircle } from "lucide-react";

function Header() {
  return (
    <header className="top-header">
      <div className="header-welcome">
        <h2>Laboratory Dashboard</h2>
        <p>Welcome back! Here's your laboratory overview.</p>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={17} />
          <input type="text" placeholder="Search here..." />
        </div>

        <button className="header-icon-btn" aria-label="Notifications">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="header-profile">
          <UserCircle size={34} />
          <div>
            <strong>Lab Admin</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
