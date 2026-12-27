"use client";

import React from "react";

export type DiagramKind =
  | "stack-heap"
  | "pointer-ref"
  | "linked-list"
  | "tree-graph"
  | "sql-joins"
  | "process-scheduling"
  | "network-flow"
  | "recursion-stack";

interface DiagramSpec {
  kind: DiagramKind;
  title: string;
  caption: string;
}

export function resolveTopicDiagram(
  topicId: string,
  title: string,
): DiagramSpec | null {
  const hay = `${topicId} ${title}`.toLowerCase();

  if (
    hay.includes("recursion") ||
    hay.includes("call stack") ||
    hay.includes("call-stack")
  ) {
    return {
      kind: "recursion-stack",
      title: "Recursion Call Stack Execution",
      caption:
        "Each recursive call pushes a new stack frame until the base case is reached, then frames unwind and return values in LIFO order.",
    };
  }

  if (
    hay.includes("stack vs heap") ||
    hay.includes("memory") ||
    hay.includes("garbage") ||
    hay.includes("ram") ||
    hay.includes("variable")
  ) {
    return {
      kind: "stack-heap",
      title: "Stack vs Heap Memory Layout",
      caption:
        "Stack stores fixed-size frames, primitives, and references in LIFO order; Heap dynamically allocates objects referenced from the stack.",
    };
  }

  if (
    hay.includes("pointer") ||
    hay.includes("reference") ||
    hay.includes("shallow") ||
    hay.includes("deep copy") ||
    hay.includes("pass by")
  ) {
    return {
      kind: "pointer-ref",
      title: "Pointer & Reference Relationship",
      caption:
        "A pointer stores the memory address (0x104) of another variable, allowing indirect access and mutation of the target value.",
    };
  }

  if (hay.includes("linked") || hay.includes("node")) {
    return {
      kind: "linked-list",
      title: "Singly Linked List Node Chain",
      caption:
        "Each node stores data and a next pointer to the following node in non-contiguous memory; the final node points to NULL.",
    };
  }

  if (
    hay.includes("bfs") ||
    hay.includes("dfs") ||
    hay.includes("tree") ||
    hay.includes("graph") ||
    hay.includes("bst") ||
    hay.includes("trie")
  ) {
    return {
      kind: "tree-graph",
      title: "Tree & Graph Traversal Order (BFS vs DFS)",
      caption:
        "BFS explores level by level using a Queue (A → B → C → D → E), while DFS dives deep along each branch using a Stack or Recursion (A → B → D → E → C).",
    };
  }

  if (
    hay.includes("join") ||
    hay.includes("sql") ||
    hay.includes("relational") ||
    hay.includes("foreign key")
  ) {
    return {
      kind: "sql-joins",
      title: "SQL JOIN Set Relationships",
      caption:
        "INNER JOIN keeps only matching rows from both tables; LEFT JOIN keeps all left rows plus matched right rows (NULL where unmatched).",
    };
  }

  if (
    hay.includes("process") ||
    hay.includes("thread") ||
    hay.includes("schedul") ||
    hay.includes("deadlock") ||
    hay.includes("context switch")
  ) {
    return {
      kind: "process-scheduling",
      title: "OS Process Lifecycle & CPU Scheduling",
      caption:
        "Processes transition from New to Ready, run on the CPU when dispatched, move to Waiting on I/O, and exit to Terminated when finished.",
    };
  }

  if (
    hay.includes("tcp") ||
    hay.includes("http") ||
    hay.includes("osi") ||
    hay.includes("dns") ||
    hay.includes("rest") ||
    hay.includes("packet") ||
    hay.includes("handshake")
  ) {
    return {
      kind: "network-flow",
      title: "Client-Server Packet & Handshake Flow",
      caption:
        "TCP establishes a reliable connection via SYN → SYN-ACK → ACK before HTTP request and response payloads travel across the network.",
    };
  }

  return null;
}

export function TopicDiagram({
  topicId,
  title,
}: {
  topicId: string;
  title: string;
}) {
  const spec = resolveTopicDiagram(topicId, title);
  if (!spec) return null;

  return (
    <figure className="rounded-xl border border-[#CBD5E1] bg-[#F0F7FF] p-3.5 sm:p-4">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-[#2563EB]">
          VISUAL MAP · {spec.title}
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        {spec.kind === "stack-heap" && (
          <svg
            viewBox="0 0 520 155"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            <rect x="16" y="14" width="190" height="128" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
            <text x="111" y="34" textAnchor="middle" fill="#2563EB" fontSize="12" fontWeight="800" fontFamily="monospace">STACK (LIFO)</text>
            <rect x="30" y="46" width="162" height="24" rx="5" fill="#F0F7FF" stroke="#10B981" strokeWidth="1.4" />
            <text x="111" y="62" textAnchor="middle" fill="#090D16" fontSize="11" fontFamily="monospace">int x = 42</text>
            <rect x="30" y="76" width="162" height="24" rx="5" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.4" />
            <text x="111" y="92" textAnchor="middle" fill="#090D16" fontSize="11" fontFamily="monospace">user → 0x7A2</text>
            <rect x="30" y="106" width="162" height="24" rx="5" fill="#F0F7FF" stroke="#CBD5E1" strokeWidth="1.4" />
            <text x="111" y="122" textAnchor="middle" fill="#1E293B" fontSize="11" fontFamily="monospace">main() frame</text>

            <path d="M192 88 C235 88 250 64 298 64" stroke="#2563EB" strokeWidth="2" fill="none" strokeDasharray="5 3" />
            <polygon points="296,59 306,64 296,69" fill="#2563EB" />

            <rect x="306" y="14" width="198" height="128" rx="10" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.8" />
            <text x="405" y="34" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="800" fontFamily="monospace">HEAP (Dynamic)</text>
            <rect x="322" y="46" width="166" height="44" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.4" />
            <text x="405" y="64" textAnchor="middle" fill="#2563EB" fontSize="10" fontWeight="700" fontFamily="monospace">0x7A2 · User Object</text>
            <text x="405" y="81" textAnchor="middle" fill="#090D16" fontSize="10" fontFamily="monospace">{`{ name: "Rafi", xp: 120 }`}</text>
            <rect x="322" y="98" width="166" height="30" rx="6" fill="#F0F7FF" stroke="#CBD5E1" strokeWidth="1.4" strokeDasharray="4 3" />
            <text x="405" y="117" textAnchor="middle" fill="#1E293B" fontSize="10" fontFamily="monospace">Free / GC-managed blocks</text>
          </svg>
        )}

        {spec.kind === "pointer-ref" && (
          <svg
            viewBox="0 0 520 130"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            <rect x="24" y="28" width="170" height="74" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
            <text x="109" y="50" textAnchor="middle" fill="#2563EB" fontSize="11" fontWeight="800" fontFamily="monospace">int* ptr (0x208)</text>
            <rect x="44" y="60" width="130" height="28" rx="6" fill="#FFFBEB" stroke="#F59E0B" strokeWidth="1.4" />
            <text x="109" y="79" textAnchor="middle" fill="#090D16" fontSize="12" fontWeight="700" fontFamily="monospace">0x104</text>

            <line x1="194" y1="74" x2="306" y2="74" stroke="#2563EB" strokeWidth="2.2" />
            <polygon points="304,68 316,74 304,80" fill="#2563EB" />
            <text x="255" y="64" textAnchor="middle" fill="#1E293B" fontSize="10" fontFamily="monospace">*ptr dereference</text>

            <rect x="318" y="28" width="178" height="74" rx="10" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.8" />
            <text x="407" y="50" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="800" fontFamily="monospace">int val (0x104)</text>
            <rect x="338" y="60" width="138" height="28" rx="6" fill="#ECFDF5" stroke="#10B981" strokeWidth="1.4" />
            <text x="407" y="79" textAnchor="middle" fill="#090D16" fontSize="13" fontWeight="800" fontFamily="monospace">42</text>
          </svg>
        )}

        {spec.kind === "linked-list" && (
          <svg
            viewBox="0 0 520 110"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            <text x="58" y="24" textAnchor="middle" fill="#2563EB" fontSize="11" fontWeight="800" fontFamily="monospace">HEAD</text>
            {[
              { x: 18, val: "10" },
              { x: 162, val: "20" },
              { x: 306, val: "30" },
            ].map((node, i) => (
              <g key={node.val}>
                <rect x={node.x} y="34" width="66" height="44" rx="6" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.8" />
                <rect x={node.x + 66} y="34" width="36" height="44" rx="6" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
                <text x={node.x + 33} y="61" textAnchor="middle" fill="#090D16" fontSize="14" fontWeight="800" fontFamily="monospace">{node.val}</text>
                <circle cx={node.x + 84} cy="56" r="4" fill="#2563EB" />
                <line x1={node.x + 88} y1="56" x2={node.x + 136} y2="56" stroke="#2563EB" strokeWidth="2" />
                <polygon points={`${node.x + 134},50 ${node.x + 144},56 ${node.x + 134},62`} fill="#2563EB" />
                <text x={node.x + 51} y="95" textAnchor="middle" fill="#1E293B" fontSize="9.5" fontFamily="monospace">Node {i + 1}</text>
              </g>
            ))}
            <rect x="452" y="40" width="54" height="32" rx="6" fill="#FEF2F2" stroke="#EF4444" strokeWidth="1.8" />
            <text x="479" y="60" textAnchor="middle" fill="#B91C1C" fontSize="11" fontWeight="800" fontFamily="monospace">NULL</text>
          </svg>
        )}

        {spec.kind === "tree-graph" && (
          <svg
            viewBox="0 0 520 155"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            <line x1="160" y1="36" x2="96" y2="82" stroke="#CBD5E1" strokeWidth="2.2" />
            <line x1="160" y1="36" x2="224" y2="82" stroke="#CBD5E1" strokeWidth="2.2" />
            <line x1="96" y1="82" x2="62" y2="128" stroke="#CBD5E1" strokeWidth="2.2" />
            <line x1="96" y1="82" x2="130" y2="128" stroke="#CBD5E1" strokeWidth="2.2" />
            {[
              { x: 160, y: 36, l: "A", c: "#F59E0B", bg: "#FFFBEB" },
              { x: 96, y: 82, l: "B", c: "#10B981", bg: "#ECFDF5" },
              { x: 224, y: 82, l: "C", c: "#10B981", bg: "#ECFDF5" },
              { x: 62, y: 128, l: "D", c: "#2563EB", bg: "#EFF6FF" },
              { x: 130, y: 128, l: "E", c: "#2563EB", bg: "#EFF6FF" },
            ].map((n) => (
              <g key={n.l}>
                <circle cx={n.x} cy={n.y} r="16" fill={n.bg} stroke={n.c} strokeWidth="2" />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fill="#090D16" fontSize="12" fontWeight="800" fontFamily="monospace">{n.l}</text>
              </g>
            ))}

            <rect x="278" y="24" width="224" height="48" rx="8" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.6" />
            <text x="292" y="44" fill="#047857" fontSize="11" fontWeight="800" fontFamily="monospace">BFS (Queue · Level-by-Level)</text>
            <text x="292" y="61" fill="#090D16" fontSize="11" fontFamily="monospace">A → B → C → D → E</text>

            <rect x="278" y="86" width="224" height="48" rx="8" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
            <text x="292" y="106" fill="#2563EB" fontSize="11" fontWeight="800" fontFamily="monospace">DFS (Stack · Depth-First)</text>
            <text x="292" y="123" fill="#090D16" fontSize="11" fontFamily="monospace">A → B → D → E → C</text>
          </svg>
        )}

        {spec.kind === "sql-joins" && (
          <svg
            viewBox="0 0 520 130"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            {[
              { x: 85, title: "INNER JOIN", left: "none", right: "none", mid: "#10B981" },
              { x: 260, title: "LEFT JOIN", left: "#F59E0B", right: "none", mid: "#F59E0B" },
              { x: 435, title: "FULL JOIN", left: "#2563EB", right: "#2563EB", mid: "#2563EB" },
            ].map((j) => (
              <g key={j.title}>
                <circle cx={j.x - 22} cy="62" r="34" fill={j.left} fillOpacity="0.22" stroke="#0F223D" strokeWidth="1.6" />
                <circle cx={j.x + 22} cy="62" r="34" fill={j.right} fillOpacity="0.22" stroke="#0F223D" strokeWidth="1.6" />
                <ellipse cx={j.x} cy="62" rx="12" ry="26" fill={j.mid} fillOpacity="0.55" />
                <text x={j.x - 32} y="66" textAnchor="middle" fill="#090D16" fontSize="10" fontWeight="700" fontFamily="monospace">A</text>
                <text x={j.x + 32} y="66" textAnchor="middle" fill="#090D16" fontSize="10" fontWeight="700" fontFamily="monospace">B</text>
                <text x={j.x} y="114" textAnchor="middle" fill="#2563EB" fontSize="11" fontWeight="800" fontFamily="monospace">{j.title}</text>
              </g>
            ))}
          </svg>
        )}

        {spec.kind === "process-scheduling" && (
          <svg
            viewBox="0 0 520 120"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            {[
              { x: 14, y: 34, w: 80, label: "NEW", c: "#94A3B8" },
              { x: 118, y: 34, w: 86, label: "READY", c: "#F59E0B" },
              { x: 228, y: 34, w: 94, label: "RUNNING", c: "#10B981" },
              { x: 346, y: 34, w: 108, label: "TERMINATED", c: "#EF4444" },
            ].map((s, idx) => (
              <g key={s.label}>
                <rect x={s.x} y={s.y} width={s.w} height="34" rx="8" fill="#FFFFFF" stroke={s.c} strokeWidth="1.8" />
                <text x={s.x + s.w / 2} y={s.y + 21} textAnchor="middle" fill="#090D16" fontSize="10.5" fontWeight="800" fontFamily="monospace">{s.label}</text>
                {idx < 3 && (
                  <line x1={s.x + s.w + 2} y1="51" x2={s.x + s.w + 22} y2="51" stroke="#475E7B" strokeWidth="1.8" />
                )}
              </g>
            ))}
            <rect x="174" y="82" width="96" height="30" rx="8" fill="#EFF6FF" stroke="#2563EB" strokeWidth="1.8" />
            <text x="222" y="101" textAnchor="middle" fill="#2563EB" fontSize="10.5" fontWeight="800" fontFamily="monospace">WAITING (I/O)</text>
            <path d="M275 68 L256 82" stroke="#2563EB" strokeWidth="1.6" />
            <path d="M190 82 L162 68" stroke="#F59E0B" strokeWidth="1.6" />
          </svg>
        )}

        {spec.kind === "network-flow" && (
          <svg
            viewBox="0 0 520 135"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            <rect x="24" y="16" width="96" height="104" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.8" />
            <text x="72" y="72" textAnchor="middle" fill="#2563EB" fontSize="12" fontWeight="800" fontFamily="monospace">CLIENT</text>
            <rect x="400" y="16" width="96" height="104" rx="10" fill="#FFFFFF" stroke="#10B981" strokeWidth="1.8" />
            <text x="448" y="72" textAnchor="middle" fill="#047857" fontSize="12" fontWeight="800" fontFamily="monospace">SERVER</text>

            <line x1="126" y1="38" x2="390" y2="38" stroke="#F59E0B" strokeWidth="2" />
            <polygon points="388,33 398,38 388,43" fill="#F59E0B" />
            <text x="260" y="32" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="700" fontFamily="monospace">1. SYN →</text>

            <line x1="394" y1="68" x2="130" y2="68" stroke="#2563EB" strokeWidth="2" />
            <polygon points="132,63 122,68 132,73" fill="#2563EB" />
            <text x="260" y="62" textAnchor="middle" fill="#2563EB" fontSize="10" fontWeight="700" fontFamily="monospace">← 2. SYN-ACK</text>

            <line x1="126" y1="98" x2="390" y2="98" stroke="#10B981" strokeWidth="2" />
            <polygon points="388,93 398,98 388,103" fill="#10B981" />
            <text x="260" y="92" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="700" fontFamily="monospace">3. ACK + HTTP Payload →</text>
          </svg>
        )}

        {spec.kind === "recursion-stack" && (
          <svg
            viewBox="0 0 520 140"
            className="w-full min-w-[340px] max-w-[520px] mx-auto h-auto"
            role="img"
            aria-label={spec.title}
          >
            {[
              { y: 16, text: "fact(1) → base case returns 1", c: "#10B981", bg: "#ECFDF5" },
              { y: 52, text: "fact(2) → waits: 2 * fact(1) = 2", c: "#F59E0B", bg: "#FFFBEB" },
              { y: 88, text: "fact(3) → waits: 3 * fact(2) = 6", c: "#2563EB", bg: "#EFF6FF" },
            ].map((f) => (
              <g key={f.text}>
                <rect x="64" y={f.y} width="340" height="28" rx="6" fill={f.bg} stroke={f.c} strokeWidth="1.6" />
                <text x="234" y={f.y + 18} textAnchor="middle" fill="#090D16" fontSize="11.5" fontWeight="700" fontFamily="monospace">{f.text}</text>
              </g>
            ))}
            <text x="448" y="42" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="800" fontFamily="monospace">UNWIND ↓</text>
            <line x1="448" y1="50" x2="448" y2="108" stroke="#10B981" strokeWidth="2" />
            <polygon points="443,106 448,116 453,106" fill="#10B981" />
          </svg>
        )}
      </div>

      <figcaption className="mt-2.5 text-xs text-[#1E293B] leading-relaxed">
        {spec.caption}
      </figcaption>
    </figure>
  );
}
