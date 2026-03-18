# 数据库可视化工具

一个基于 Next.js 的 PostgreSQL 数据库可视化应用，采用 Claymorphism (软泥风格) UI 设计。

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue)

## 功能特性

- **仪表盘** - 数据库概览、表统计
- **表浏览** - 查看所有表和视图的结构
- **数据预览** - 分页、排序、搜索表数据
- **SQL 编辑器** - Monaco 编辑器，语法高亮，只读查询
- **表关系图** - React Flow 可视化表关系
- **Claymorphism UI** - 可爱的软泥风格界面

## 技术栈

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- PostgreSQL (pg)
- Monaco Editor
- React Flow
- Lucide Icons

## 快速开始

### 前置要求

- Node.js 18+
- PostgreSQL 数据库

### 安装

```bash
git clone https://github.com/b19921001/db-visualizer.git
cd db-visualizer
npm install
```

### 配置

修改 `src/lib/db.ts` 中的数据库连接信息：

```typescript
const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'your_database',
  user: 'your_user',
  password: 'your_password',
});
```

或使用环境变量：

```bash
export DB_HOST=localhost
export DB_PORT=5432
export DB_NAME=your_database
export DB_USER=your_user
export DB_PASS=your_password
```

### 运行

```bash
npm run dev
```

访问 http://localhost:3000

## 项目结构

```
src/
├── app/
│   ├── page.tsx          # 首页仪表盘
│   ├── tables/           # 表列表和详情
│   ├── query/            # SQL 编辑器
│   └── relations/        # 表关系图
├── components/
│   └── Sidebar.tsx       # 侧边栏导航
└── lib/
    └── db.ts             # 数据库连接
```

## 安全特性

- SQL 编辑器仅允许 SELECT 查询
- 禁止 INSERT/UPDATE/DELETE/DROP 等操作
- 查询结果默认限制 1000 行

## License

[MIT](LICENSE)
