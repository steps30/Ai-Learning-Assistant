import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText, Brain } from "lucide-react";

export default function Sidebar() {
  const location = useLocation();

  const menu = [
    { name: "Dashboard",  path: "/",          icon: <LayoutDashboard size={18} /> },
    { name: "Documents",  path: "/documents",  icon: <FileText size={18} /> },
    { name: "Flashcards", path: "/flashcards", icon: <Brain size={18} /> },
  ];

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <div className="w-64 min-h-screen bg-gray-900 border-r border-white/10 p-5 flex flex-col">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-blue-400">AI Learning</h1>
        <p className="text-xs text-gray-500 mt-0.5">Your personal study assistant</p>
      </div>

      <nav className="flex-1 space-y-1">
        {menu.map((item) => (
          <Link key={item.path} to={item.path}>
            <div
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition text-sm font-medium ${
                isActive(item.path)
                  ? "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                  : "text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              {item.name}
            </div>
          </Link>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-white/10">
        <p className="text-xs text-gray-600 text-center">AI Learning Assistant v1.0</p>
      </div>
    </div>
  );
}