'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { Play, AlertCircle, Copy, Check } from 'lucide-react';

export default function QueryPage() {
  const [sql, setSql] = useState('SELECT * FROM stock_info LIMIT 10');
  const [results, setResults] = useState<{ rows: Record<string, unknown>[]; rowCount: number; fields: { name: string }[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleExecute = async () => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch('/api/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sql }),
      });

      const data = await response.json();

      if (response.ok) {
        setResults(data);
      } else {
        setError(data.error || 'Query execution failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(results?.rows, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exampleQueries = [
    { label: '所有表', query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'" },
    { label: '股票信息', query: 'SELECT * FROM stock_info LIMIT 10' },
    { label: '日K线', query: 'SELECT * FROM klines_daily ORDER BY kline_time DESC LIMIT 10' },
    { label: '表大小', query: "SELECT schemaname,relname,n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC" },
  ];

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">SQL 查询</h1>
            <p className="text-gray-600">执行只读 SQL 查询（仅支持 SELECT 语句）</p>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">快速示例：</p>
            <div className="flex flex-wrap gap-2">
              {exampleQueries.map((q) => (
                <button
                  key={q.label}
                  onClick={() => setSql(q.query)}
                  className="clay-badge hover:bg-pink-200 cursor-pointer transition-colors"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          <div className="clay-card p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <label className="block text-sm font-semibold text-gray-700">SQL 查询语句</label>
              <button
                onClick={handleExecute}
                disabled={loading || !sql.trim()}
                className="clay-button flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-300 rounded-full animate-spin"></div>
                ) : (
                  <Play className="w-4 h-4" />
                )}
                {loading ? '执行中...' : '执行'}
              </button>
            </div>

            <textarea
              value={sql}
              onChange={(e) => setSql(e.target.value)}
              placeholder="在这里输入 SELECT 查询语句..."
              className="clay-input w-full h-48 font-mono text-sm resize-none"
              spellCheck={false}
            />
          </div>

          {error && (
            <div className="clay-card p-4 mb-6 border-red-300 bg-red-50">
              <div className="flex items-center gap-3 text-red-600">
                <AlertCircle className="w-5 h-5" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {results && (
            <div className="clay-card p-4">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">查询结果</h3>
                  <p className="text-sm text-gray-500">
                    返回 {results.rowCount} 行数据
                  </p>
                </div>
                <button
                  onClick={handleCopy}
                  className="clay-button flex items-center gap-2 text-sm"
                >
                  {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  {copied ? '已复制' : '复制JSON'}
                </button>
              </div>

              <div className="overflow-auto max-h-96">
                <table className="clay-table text-sm">
                  <thead>
                    <tr>
                      {results.fields.map((field) => (
                        <th key={field.name}>{field.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.rows.map((row, idx) => (
                      <tr key={idx}>
                        {results.fields.map((field) => (
                          <td key={field.name}>
                            {typeof row[field.name] === 'object'
                              ? JSON.stringify(row[field.name])
                              : String(row[field.name])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
