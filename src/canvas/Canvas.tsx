// 第一步：纯画布空壳。只验证三件事——
//   1. 画布本身：可以拖动平移、滚轮缩放
//   2. 节点：双击空白处新建一个通用节点，节点可以拖动
//   3. 连线：从节点边缘的连接点拖出连线，连到另一个节点
// 故意不用自定义节点类型组件（文本/图片/视频等节点类型是第二步的内容），
// 全部用 @xyflow/react 最基础的内置节点渲染——这样完全贴合官方文档的"Basic usage"写法，
// 不会有自定义类型跟库的类型系统打架的问题。
import { useCallback, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent, DragEvent as ReactDragEvent } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

let counter = 0;
const nextId = () => `node_${Date.now()}_${counter++}`;

// 根据拖进来的文件名猜一个"节点类型"标签，纯展示用，第一步不涉及真实的生成逻辑
function guessKindLabel(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  if (["png", "jpg", "jpeg", "webp", "gif"].includes(ext)) return "图片";
  if (["mp4", "mov", "webm"].includes(ext)) return "视频";
  if (["mp3", "wav", "m4a", "ogg"].includes(ext)) return "音频";
  return "文件";
}

const initialNodes: Node[] = [
  { id: "demo-1", position: { x: 160, y: 160 }, data: { label: "双击空白处新建节点\n从边缘拖出连线试试" } },
];
const initialEdges: Edge[] = [];

function CanvasInner() {
  const [nodes, setNodes] = useState<Node[]>(initialNodes);
  const [edges, setEdges] = useState<Edge[]>(initialEdges);
  const { screenToFlowPosition } = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );
  const onConnect: OnConnect = useCallback(
    (connection) => setEdges((eds) => addEdge(connection, eds)),
    []
  );

  function addNodeAt(x: number, y: number) {
    const id = nextId();
    setNodes((nds) => [
      ...nds,
      { id, position: { x, y }, data: { label: `节点 ${id.slice(-4)}` } },
    ]);
  }

  // 双击空白画布新建节点
  function handlePaneDoubleClick(event: ReactMouseEvent) {
    const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    addNodeAt(pos.x, pos.y);
  }

  // 把图片/视频/音频文件拖进画布，自动生成一个标了文件名和类型的占位节点
  // （只是视觉占位，第一步不会真的上传或处理这些文件；真正按类型渲染不同节点是第二步的内容）
  function handleDrop(event: ReactDragEvent) {
    event.preventDefault();
    const files = Array.from(event.dataTransfer.files || []);
    if (files.length === 0) return;
    const pos = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    setNodes((nds) => [
      ...nds,
      ...files.map((file, i) => {
        const id = nextId();
        return {
          id,
          position: { x: pos.x + i * 40, y: pos.y + i * 40 },
          data: { label: `${guessKindLabel(file.name)}：${file.name}` },
        };
      }),
    ]);
  }

  function handleDragOver(event: ReactDragEvent) {
    event.preventDefault();
  }

  return (
    <div
      ref={wrapperRef}
      className="relative h-screen w-full bg-paper"
      onDoubleClick={handlePaneDoubleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <div className="absolute top-6 left-10 z-10 bg-white border border-line rounded-xl shadow-sm px-3 py-2.5 flex items-center">
        <button
          onClick={() => addNodeAt(200 + Math.random() * 300, 150 + Math.random() * 200)}
          className="rounded-full bg-moss-700 text-paper px-4 py-2 text-sm shadow"
        >
          + 新建节点
        </button>
        <span className="ml-3 text-xs text-ink-faint align-middle">
          双击空白处新建节点 · 拖文件进画布试试 · 从节点边缘拖线连接
        </span>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={22} size={1} color="#D7D2C4" />
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable />
      </ReactFlow>
    </div>
  );
}

export default function Canvas() {
  return (
    <ReactFlowProvider>
      <CanvasInner />
    </ReactFlowProvider>
  );
}
