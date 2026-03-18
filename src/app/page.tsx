'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';
import { formatNumber } from '@/lib/utils';
import { ArrowRight, Database, TrendingUp, TableIcon } from 'lucide-react';

interface TableInfo {
  table_name: string;
  table_type: string;
}

export default function HomePage() {
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalTables: 0 });

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/tables');
        const data = await response.json();
        setTables(data.tables);
        setStats({
          totalTables: data.tables.length,
        });
      } catch (error) {
        console.error('Failed to fetch tables:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8 animate-bounce-in">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              欢迎使用{' '}
              <span className="bg-gradient-to-r from-pink-400 to-blue-400 bg-clip-text text-transparent">
                数据库可视化
              </span>
            </h1>
            <p className="text-gray-600">
              通过可爱友好的界面探索您的 PostgreSQL 数据库
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="clay-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-200 to-pink-300 flex items-center justify-center">
                  <TableIcon className="w-6 h-6 text-gray-700" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">数据表总数</p>
                  <p className="text-2xl font-bold text-gray-800">{formatNumber(stats.totalTables)}</p>
                </div>
              </div>
            </div>

            <div className="clay-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-200 to-blue-300 flex items-center justify-center">
                  <Database className="w-6 h-6 text-gray-700" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">数据库</p>
                  <p className="text-lg font-bold text-gray-800">gest_realtime</p>
                </div>
              </div>
            </div>

            <div className="clay-card p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-200 to-green-300 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-gray-700" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">状态</p>
                  <p className="text-lg font-bold text-green-600">已连接</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">可用数据表</h2>
            <p className="text-gray-600">点击表名查看结构和数据</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="clay-card p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-100 rounded w-1/2"></div>
              </div>
            ))}
          </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tables.map((table, index) => (
                <Link
                  key={table.table_name}
                  href={`/tables/${table.table_name}`}
                  className="clay-card p-4 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-200 to-purple-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                        <TableIcon className="w-4 h-4 text-gray-700" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800 group-hover:text-pink-600 transition-colors">
                          {table.table_name}
                        </h3>
                        <p className="text-xs text-gray-500">{table.table_type}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-pink-500 group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
