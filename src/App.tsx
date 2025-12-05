import CanvasStage from "./canvas/CanvasStage";
import Toolbar from "./components/Toolbar";
import Timeline from "./components/Timeline";
import PropertiesPanel from "./components/PropertiesPanel";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import RadialMediaSlices from "./components/RadialMediaSlices";
import { desc } from "framer-motion/client";

function App() {
  useKeyboardShortcuts();

  const data = [
    { id: "1", type: "image", src: "/img1.jpg",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "2", type: "video", src: "/AstroPhotography.mp4",label: "Nature", descirption:"Beautiful scenery of nature" },
    { id: "3", type: "image", src: "/img2.JPG",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "4", type: "image", src: "/img3.JPG",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "5", type: "video", src: "/stargazing.mp4",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "6", type: "image", src: "/img4.JPG",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "7", type: "image", src: "/img1.jpg",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "8", type: "video", src: "/AstroPhotography.mp4",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "9", type: "image", src: "/img2.JPG",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "10", type: "image", src: "/img3.JPG",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "11", type: "video", src: "/stargazing.mp4",label: "Nature",descirption:"Beautiful scenery of nature" },
    { id: "12", type: "image", src: "/img4.JPG",label: "Nature",descirption:"Beautiful scenery of nature" },
  ];

  return (
    <div className="w-screen h-screen relative flex justify-center items-center flex-col gap-4">
      <div className="flex justify-center mt-10">
        <RadialMediaSlices data={data} />
      </div>
    </div>
  );
}

export default App;

// import React, { useRef, useEffect, useState } from "react";

// /* ----------------------------- TYPES ------------------------------ */

// type Node = {
//   state: string;
//   g: number;
//   h: number;
//   f: number;
//   move: string | null;
//   parent: Node | null;
//   children: Node[];
//   x?: number;
//   y?: number;
// };

// const GOAL = "12345678_";

// const MOVE_COLORS: Record<string, string> = {
//   UP: "#2563eb",
//   DOWN: "#dc2626",
//   LEFT: "#16a34a",
//   RIGHT: "#d97706"
// };

// /* ----------------------------- HEURISTIC ------------------------------ */

// function heuristic(state: string): number {
//   let d = 0;
//   for (let i = 0; i < 9; i++) {
//     const c = state[i];
//     if (c !== "_") {
//       const gi = GOAL.indexOf(c);
//       d += Math.abs(Math.floor(gi / 3) - Math.floor(i / 3));
//       d += Math.abs(gi % 3 - i % 3);
//     }
//   }
//   return d;
// }

// /* ----------------------------- NEIGHBORS ------------------------------ */

// function getNeighbors(
//   state: string,
//   parentState: string | null
// ): { state: string; move: string }[] {
//   const moves = [
//     { dx: -1, dy: 0, move: "UP" },
//     { dx: 1, dy: 0, move: "DOWN" },
//     { dx: 0, dy: -1, move: "LEFT" },
//     { dx: 0, dy: 1, move: "RIGHT" }
//   ];

//   const idx = state.indexOf("_");
//   const x = Math.floor(idx / 3);
//   const y = idx % 3;

//   const result: { state: string; move: string }[] = [];

//   for (const m of moves) {
//     const nx = x + m.dx;
//     const ny = y + m.dy;

//     if (nx >= 0 && nx < 3 && ny >= 0 && ny < 3) {
//       const nidx = nx * 3 + ny;
//       const arr = state.split("");
//       [arr[idx], arr[nidx]] = [arr[nidx], arr[idx]];
//       const nextState = arr.join("");

//       if (parentState && nextState === parentState) continue; // prevent going back

//       result.push({ state: nextState, move: m.move });
//     }
//   }
//   return result;
// }

// /* ----------------------------- A* + TREE ------------------------------ */

// function buildTree(start: string): Node {
//   const root: Node = {
//     state: start,
//     g: 0,
//     h: heuristic(start),
//     f: heuristic(start),
//     move: null,
//     parent: null,
//     children: []
//   };

//   const open: Node[] = [root];
//   const visited = new Set<string>();

//   while (open.length > 0) {
//     open.sort((a, b) => a.f - b.f);
//     const node = open.shift()!;
//     visited.add(node.state);

//     if (node.state === GOAL) return root;

//     const nbs = getNeighbors(node.state, node.parent ? node.parent.state : null);

//     for (const nb of nbs) {
//       if (visited.has(nb.state)) continue;

//       const child: Node = {
//         state: nb.state,
//         g: node.g + 1,
//         h: heuristic(nb.state),
//         f: node.g + 1 + heuristic(nb.state),
//         move: nb.move,
//         parent: node,
//         children: []
//       };

//       node.children.push(child);
//       open.push(child);
//     }
//   }

//   return root;
// }

// /* ----------------------------- COMPONENT ------------------------------ */

// function PuzzleTreeVisualizer() {
//   const [initial, setInitial] = useState("123456_78");
//   const [tree, setTree] = useState<Node | null>(null);

//   const canvasRef = useRef<HTMLCanvasElement | null>(null);

//   const [scale, setScale] = useState(1);
//   const [offset, setOffset] = useState({ x: 0, y: 0 });

//   const dragging = useRef(false);
//   const last = useRef({ x: 0, y: 0 });

//   /* -------- Position nodes in vertical tree -------- */

//   function positionTree(node: Node, x: number, y: number) {
//     node.x = x;
//     node.y = y;

//     const gapX = 220;
//     const gapY = 220;

//     node.children.forEach((child, i) => {
//       const total = node.children.length;
//       const cx = x + (i - (total - 1) / 2) * gapX;
//       const cy = y + gapY;
//       positionTree(child, cx, cy);
//     });
//   }

//   /* -------- Draw 3x3 grid -------- */

//   function drawGrid(ctx: CanvasRenderingContext2D, s: string, x: number, y: number) {
//     const cell = 28;

//     for (let i = 0; i < 9; i++) {
//       const r = Math.floor(i / 3);
//       const c = i % 3;

//       ctx.fillStyle = s[i] === "_" ? "#e5e7eb" : "#fde68a";
//       ctx.fillRect(x + c * cell, y + r * cell, cell, cell);

//       ctx.strokeStyle = "#000";
//       ctx.strokeRect(x + c * cell, y + r * cell, cell, cell);

//       if (s[i] !== "_") {
//         ctx.fillStyle = "#000";
//         ctx.font = "16px bold sans-serif";
//         ctx.fillText(s[i], x + c * cell + 9, y + r * cell + 18);
//       }
//     }
//   }

//   /* -------- Draw nodes recursively -------- */

//   function drawNode(ctx: CanvasRenderingContext2D, node: Node) {
//     if (node.x == null || node.y == null) return;

//     const boxW = 140;
//     const boxH = 150;

//     // Box
//     ctx.fillStyle = "#ffffff";
//     ctx.strokeStyle = "#0f172a";
//     ctx.lineWidth = 2;
//     ctx.fillRect(node.x - boxW / 2, node.y - boxH / 2, boxW, boxH);
//     ctx.strokeRect(node.x - boxW / 2, node.y - boxH / 2, boxW, boxH);

//     // Grid
//     drawGrid(ctx, node.state, node.x - 42, node.y - 42);

//     // Labels
//     ctx.fillStyle = "#000";
//     ctx.font = "14px sans-serif";

//     if (!node.parent) {
//       ctx.fillText("Initial State", node.x - 40, node.y - 60);
//     } else {
//       ctx.fillStyle = MOVE_COLORS[node.move!];
//       ctx.fillText(node.move!, node.x - 18, node.y - 60);
//       ctx.fillStyle = "#000";
//     }

//     ctx.fillText(`f=${node.f}`, node.x - 50, node.y + 55);
//     ctx.fillText(`g=${node.g}`, node.x - 50, node.y + 72);
//     ctx.fillText(`h=${node.h}`, node.x + 15, node.y + 72);

//     // Arrows to children
//     for (const child of node.children) {
//       if (child.x && child.y) {
//         ctx.strokeStyle = MOVE_COLORS[child.move!] || "#444";
//         ctx.beginPath();
//         ctx.moveTo(node.x, node.y + boxH / 2);
//         ctx.lineTo(child.x, child.y - boxH / 2);
//         ctx.stroke();
//       }
//     }

//     // Draw children recursively
//     for (const ch of node.children) drawNode(ctx, ch);
//   }

//   /* -------- Canvas Rendering -------- */

//   useEffect(() => {
//     if (!tree || !canvasRef.current) return;

//     const canvas = canvasRef.current;
//     const ctx = canvas.getContext("2d")!;

//     canvas.width = canvas.clientWidth * 2;
//     canvas.height = canvas.clientHeight * 2;

//     ctx.scale(2, 2);
//     ctx.clearRect(0, 0, canvas.width, canvas.height);

//     ctx.save();
//     ctx.translate(offset.x, offset.y);
//     ctx.scale(scale, scale);

//     positionTree(tree, 800, 60);
//     drawNode(ctx, tree);

//     ctx.restore();
//   }, [tree, scale, offset]);

//   /* ----------------------- UI ----------------------- */

//   return (
//     <div className="w-full h-screen flex flex-col p-4 bg-gray-100">
//       <div className="flex gap-4 mb-3">
//         <input
//           className="px-3 py-2 border rounded shadow"
//           value={initial}
//           onChange={(e) => setInitial(e.target.value)}
//           maxLength={9}
//         />
//         <button
//           className="px-4 py-2 bg-blue-600 text-white rounded"
//           onClick={() => setTree(buildTree(initial))}
//         >
//           Solve & Visualize
//         </button>
//       </div>

//       <canvas
//         ref={canvasRef}
//         className="flex-1 w-full bg-white border shadow"
//         onWheel={(e) => setScale((s) => Math.max(0.3, s - e.deltaY * 0.001))}
//         onMouseDown={(e) => {
//           dragging.current = true;
//           last.current = { x: e.clientX, y: e.clientY };
//         }}
//         onMouseMove={(e) => {
//           if (!dragging.current) return;
//           const dx = e.clientX - last.current.x;
//           const dy = e.clientY - last.current.y;
//           setOffset((o) => ({ x: o.x + dx, y: o.y + dy }));
//           last.current = { x: e.clientX, y: e.clientY };
//         }}
//         onMouseUp={() => (dragging.current = false)}
//       />
//     </div>
//   );
// }
