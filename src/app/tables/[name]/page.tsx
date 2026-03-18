'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { formatNumber } from '@/lib/utils';
import { ArrowLeft, Columns, ArrowUpDown, Search, Hash } from 'lucide-react';

interface ColumnInfo {
  column_name: string;
  data_type: string;
  is_nullable: string;
  column_default: string | null;
  character_maximum_length: number | null;
}

interface IndexInfo {
  indexname: string;
  indexdef: string;
}

interface ForeignKeyInfo {
  constraint_name: string;
  column_name: string;
  foreign_table_name: string;
  foreign_column_name: string;
}

interface TableStats {
  row_count: number;
  table_size: string;
}

interface Record {
  [key: string]: unknown;
}

function formatCellValue(value: unknown, dataType: string): string {
  if (value === null || value === undefined) return '';
  
  if (dataType === 'date') {
    const dateStr = String(value);
    if (dateStr.includes('T')) {
      const d = new Date(dateStr);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return dateStr.split('T')[0];
  }
  
  if (dataType.includes('timestamp')) {
    return new Date(value as string).toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).replace(/\//g, '-');
  }
  
  if (dataType.includes('numeric') || dataType.includes('integer') || dataType.includes('bigint')) {
    return formatNumber(Number(value));
  }
  
  return String(value).substring(0, 50);
}

export default function TableDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [tableName, setTableName] = useState<string>('');
  const [columns, setColumns] = useState<ColumnInfo[]>([]);
  const [indexes, setIndexes] = useState<IndexInfo[]>([]);
  const [foreignKeys, setForeignKeys] = useState<ForeignKeyInfo[]>([]);
  const [stats, setStats] = useState<TableStats>({ row_count: 0, table_size: '0B' });
  const [data, setData] = useState<Record[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [searchColumn, setSearchColumn] = useState('');
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    if (params.name) {
      setTableName(params.name as string);
    }
  }, [params.name]);

  useEffect(() => {
    if (!tableName) return;
    
    async function fetchTableInfo() {
      setLoading(true);
      try {
        const [columnsRes, indexesRes, foreignKeysRes, statsRes] = await Promise.all([
          fetch(`/api/tables/${tableName}?action=columns`).then(r => r.json()),
          fetch(`/api/tables/${tableName}?action=indexes`).then(r => r.json()),
          fetch(`/api/tables/${tableName}?action=foreign-keys`).then(r => r.json()),
          fetch(`/api/tables/${tableName}?action=stats`).then(r => r.json()),
        ]);

        setColumns(columnsRes.columns || []);
        setIndexes(indexesRes.indexes || []);
        setForeignKeys(foreignKeysRes.foreignKeys || []);
        setStats(statsRes.stats || { row_count: 0, table_size: '0B' });
      } catch (error) {
        console.error('Failed to fetch table info:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchTableInfo();
  }, [tableName]);

  useEffect(() => {
    async function fetchTableData() {
      if (!tableName) return;
      
      try {
        const queryParams = new URLSearchParams({
          action: 'data',
          page: page.toString(),
          pageSize: pageSize.toString(),
          sortBy,
          sortOrder,
          searchColumn,
          searchValue,
        });
        
        const response = await fetch(`/api/tables/${tableName}?${queryParams}`);
        const result = await response.json();
        
        setData(result.rows || []);
        setTotalPages(result.totalPages || 1);
      } catch (error) {
        console.error('Failed to fetch table data:', error);
      }
    }
    
    fetchTableData();
  }, [tableName, page, pageSize, sortBy, sortOrder, searchColumn, searchValue]);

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
      <main className="flex-1 overflow-auto">
        <div className="p-6 border-b border-pink-200 bg-white sticky top-0 z-10">
          <button
            onClick={() => router.back()}
            className="clay-button flex items-center gap-2 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tables
          </button>
        </div>

        <div className="p-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-800 mb-2">{tableName}</h1>
              <div className="flex gap-4">
                <div className="clay-badge">
                  <Hash className="w-3 h-3" />
                  {stats.row_count.toLocaleString()} rows
                </div>
                <div className="clay-badge">{stats.table_size}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="clay-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-gray-800">Columns</h2>
                  <Columns className="w-5 h-5 text-pink-500" />
                </div>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {columns.map((col) => (
                    <div key={col.column_name} className="flex items-center justify-between p-2 rounded-lg hover:bg-pink-50 transition-colors">
                      <span className="font-medium text-gray-700">{col.column_name}</span>
                      <div className="flex items-center gap-2">
                        <span className="clay-badge">{col.data_type}</span>
                        <span className="text-xs text-gray-500">
                          {col.is_nullable === 'YES' ? 'Nullable' : 'Not Null'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="clay-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-gray-800">Indexes</h2>
                  <Hash className="w-5 h-5 text-blue-500" />
                </div>
                <div className="space-y-2 max-h-64 overflow-auto">
                  {indexes.length === 0 ? (
                    <p className="text-sm text-gray-500">No indexes</p>
                  ) : (
                    indexes.map((idx) => (
                      <div key={idx.indexname} className="p-2 rounded-lg bg-blue-50">
                        <p className="text-sm font-mono text-gray-700">{idx.indexname}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="clay-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Data Preview</h2>
                <div className="flex items-center gap-3">
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                    className="clay-input px-3 py-1 text-sm"
                  >
                    <option value={10}>10 rows</option>
                    <option value={20}>20 rows</option>
                    <option value={50}>50 rows</option>
                    <option value={100}>100 rows</option>
                  </select>
                  
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-gray-400" />
                    <select
                      value={searchColumn}
                      onChange={(e) => setSearchColumn(e.target.value)}
                      className="clay-input px-3 py-1 text-sm"
                    >
                      <option value="">All columns</option>
                      {columns.map((col) => (
                        <option key={col.column_name} value={col.column_name}>
                          {col.column_name}
                        </option>
                      ))}
                    </select>
                    {searchColumn && (
                      <input
                        type="text"
                        placeholder="Search..."
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        className="clay-input px-3 py-1 text-sm w-40"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="overflow-auto rounded-lg border-3 border-pink-200">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-pink-100 to-blue-100 sticky top-0">
                    <tr>
                      {columns.map((col) => (
                        <th
                          key={col.column_name}
                          className="px-4 py-3 text-left text-sm font-semibold text-gray-700 cursor-pointer hover:bg-pink-200 transition-colors whitespace-nowrap"
                          onClick={() => {
                            if (sortBy === col.column_name) {
                              setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                            } else {
                              setSortBy(col.column_name);
                              setSortOrder('asc');
                            }
                          }}
                        >
                          <div className="flex items-center gap-1">
                            {col.column_name}
                            {sortBy === col.column_name && (
                              sortOrder === 'asc' ? (
                                <ArrowUpDown className="w-3 h-3" />
                              ) : (
                                <ArrowUpDown className="w-3 h-3 rotate-180" />
                              )
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, idx) => (
                      <tr key={idx} className="hover:bg-pink-50 transition-colors">
                        {columns.map((col) => (
                          <td key={col.column_name} className="px-4 py-2 text-sm text-gray-700 whitespace-nowrap">
                            {formatCellValue(row[col.column_name], col.data_type)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-gray-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="clay-button px-3 py-1 text-sm disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="clay-button px-3 py-1 text-sm disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
