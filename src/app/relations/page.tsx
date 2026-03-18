'use client';

import { useEffect, useState, useCallback } from 'react';
import Sidebar from '@/components/Sidebar';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { GitBranch, Database, AlertCircle, Link2 } from 'lucide-react';

interface ForeignKeyData {
  table_name: string;
  column_name: string;
  foreign_table_name: string;
  foreign_column_name: string;
}

interface TableInfo {
  table_name: string;
  table_type: string;
}

interface ColumnInfo {
  column_name: string;
  data_type: string;
}

const nodeStyle = {
  padding: '12px 20px',
  borderRadius: '16px',
  background: 'white',
  border: '3px solid #FFD1DC',
  boxShadow: 'inset -2px -2px 6px rgba(0,0,0,0.1), 4px 4px 10px rgba(0,0,0,0.08)',
  fontSize: '14px',
  fontWeight: '600',
  width: 180,
};

export default function RelationsPage() {
  const [foreignKeys, setForeignKeys] = useState<ForeignKeyData[]>([]);
  const [tables, setTables] = useState<TableInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [showInferred, setShowInferred] = useState(false);
  const [inferredRelations, setInferredRelations] = useState<Array<{
    source: string;
    target: string;
    column: string;
  }>>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [relationsRes, tablesRes] = await Promise.all([
          fetch('/api/relations'),
          fetch('/api/tables'),
        ]);
        const relationsData = await relationsRes.json();
        const tablesData = await tablesRes.json();
        setForeignKeys(relationsData.foreignKeys || []);
        setTables(tablesData.tables || []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (tables.length === 0) return;

    const baseTables = tables.filter(t => t.table_type === 'BASE TABLE');
    
    const newNodes: Node[] = baseTables.map((table, index) => {
      const row = Math.floor(index / 4);
      const col = index % 4;
      return {
        id: table.table_name,
        position: { x: col * 250 + 50, y: row * 150 + 50 },
        data: { label: table.table_name },
        style: nodeStyle,
      };
    });

    if (foreignKeys.length > 0) {
      const newEdges: Edge[] = foreignKeys.map((fk, index) => ({
        id: `e-fk-${index}`,
        source: fk.table_name,
        target: fk.foreign_table_name,
        animated: true,
        style: { stroke: '#FF6B9D', strokeWidth: 2 },
        label: `${fk.column_name} → ${fk.foreign_column_name}`,
        labelStyle: { fill: '#666', fontSize: 10 },
      }));
      setEdges(newEdges);
      setNodes(newNodes);
    } else if (showInferred) {
      const inferred = inferRelations(baseTables.map(t => t.table_name));
      setInferredRelations(inferred);
      
      const newEdges: Edge[] = inferred.map((rel, index) => ({
        id: `e-inf-${index}`,
        source: rel.source,
        target: rel.target,
        animated: false,
        style: { stroke: '#ADD8E6', strokeWidth: 2, strokeDasharray: '5,5' },
        label: rel.column,
        labelStyle: { fill: '#666', fontSize: 10 },
      }));
      setEdges(newEdges);
      setNodes(newNodes);
    } else {
      setEdges([]);
      setNodes(newNodes);
    }
  }, [foreignKeys, tables, showInferred]);

  function inferRelations(tableNames: string[]): Array<{ source: string; target: string; column: string }> {
    const commonColumns = ['symbol', 'stock_code', 'code', 'id', 'ticker'];
    const relations: Array<{ source: string; target: string; column: string }> = [];
    
    const stockTables = tableNames.filter(t => 
      t.includes('stock') || t.includes('kline') || t.includes('alert') || t.includes('quote')
    );
    
    if (stockTables.includes('stock_info')) {
      stockTables.forEach(table => {
        if (table !== 'stock_info') {
          relations.push({ source: table, target: 'stock_info', column: 'symbol' });
        }
      });
    }
    
    return relations;
  }

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    console.log('Clicked node:', node.id);
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <div className="h-full flex flex-col p-8">
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">表关系图</h1>
                <p className="text-gray-600">可视化展示表之间的外键关系</p>
              </div>
              {foreignKeys.length === 0 && !loading && (
                <button
                  onClick={() => setShowInferred(!showInferred)}
                  className={`clay-button flex items-center gap-2 ${showInferred ? 'bg-blue-100' : ''}`}
                >
                  <Link2 className="w-4 h-4" />
                  {showInferred ? '隐藏推断关系' : '显示推断关系'}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="animate-spin rounded-full w-12 h-12 border-4 border-pink-300 border-t-pink-200"></div>
            </div>
          ) : foreignKeys.length === 0 && !showInferred ? (
            <div className="flex-1 clay-card flex flex-col items-center justify-center">
              <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">未找到外键关系</h3>
              <p className="text-gray-500 text-center max-w-md mb-4">
                此数据库没有定义外键约束。您可以点击"显示推断关系"按钮，
                基于列名推断可能的表关系（如共享 symbol 列的表）。
              </p>
              <button
                onClick={() => setShowInferred(true)}
                className="clay-button flex items-center gap-2"
              >
                <Link2 className="w-4 h-4" />
                显示推断关系
              </button>
            </div>
          ) : (
            <div className="flex-1 clay-card overflow-hidden">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodeClick={onNodeClick}
                fitView
                attributionPosition="bottom-left"
              >
                <Background />
                <Controls />
                <MiniMap />
              </ReactFlow>
            </div>
          )}

          {showInferred && inferredRelations.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700">
                <strong>提示：</strong> 蓝色虚线表示推断的表关系（基于列名推断，非数据库实际约束）。
                共发现 {inferredRelations.length} 个可能的关系。
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
