import React from "react";
import { Outlet } from "react-router-dom";
import AppToolbar from "./AppToolbar";

export default function AppShell() {
  return (
    <div className="app-shell">
      <header className="app-shell-header">
        <AppToolbar />
      </header>
      <main className="app-shell-main">
        <Outlet />
      </main>
    </div>
  );
}
