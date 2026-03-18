'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';
import { Table, Eye, Search } from 'lucide-react';

interface TableInfo {
  table_name: string;
  table_type: string;
}

export default function TablesPage() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchTables() {
      try {
        const response = await fetch('/api/tables');
        const data = await response.json();
        setTables(data.tables);
      } catch (error) {
        console.error('Failed to fetch tables:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTables();
  }, []);

  const filteredTables = tables.filter((table) =>
    table.table_name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full w-12 h-12 border-4 border-pink-300 border-t-pink-200"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">所有数据表</h1>
            <p className="text-gray-600">浏览和探索数据库表</p>
          </div>

          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索数据表..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="clay-input pl-10 pr-4 w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTables.map((table) => (
              <Link
                key={table.table_name}
                href={`/tables/${table.table_name}`}
                className="clay-card p-4 hover:scale-105 transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-200 to-blue-200 flex items-center justify-center">
                    <Table className="w-5 h-5 text-gray-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">{table.table_name}</h3>
                    <p className="text-xs text-gray-500">{table.table_type}</p>
                  </div>
                  <Eye className="w-5 h-5 text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
