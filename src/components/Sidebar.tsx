'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Database,
  Table2,
  Search,
  GitBranch,
  Home,
  FileText,
} from 'lucide-react';

const navItems = [
  { href: '/', icon: Home, label: '仪表盘' },
  { href: '/tables', icon: Table2, label: '数据表' },
  { href: '/query', icon: Search, label: 'SQL查询' },
  { href: '/relations', icon: GitBranch, label: '表关系' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="clay-sidebar h-screen w-64 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-blue-300 flex items-center justify-center animate-float">
            <Database className="w-5 h-5 text-gray-700" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-gray-800">数据库可视化</h1>
        <p className="text-xs text-gray-500">PostgreSQL 数据库</p>
      </div>

      <nav className="flex-1 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`clay-nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-pink-200">
        <div className="clay-card p-3">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-pink-500" />
            <span className="text-xs font-semibold text-gray-600">已连接</span>
          </div>
          <p className="text-sm font-bold text-gray-800">gest_realtime</p>
          <p className="text-xs text-gray-500">localhost:5432</p>
        </div>
      </div>
    </aside>
  );
}
