type Tone = "root" | "on" | "off" | "stage" | "rejected" | "offer";

type FlowNode = {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  count: number;
  tone: Tone;
  accent?: "on" | "off";
};

const NODES: Record<string, FlowNode> = {
  season: { x: 16, y: 222, w: 104, h: 56, label: "SEASON", count: 30, tone: "root" },
  onCampus: {
    x: 150,
    y: 128,
    w: 120,
    h: 44,
    label: "ON-CAMPUS",
    count: 12,
    tone: "on",
    accent: "on",
  },
  offCampus: {
    x: 150,
    y: 328,
    w: 120,
    h: 44,
    label: "OFF-CAMPUS",
    count: 18,
    tone: "off",
    accent: "off",
  },
  onNext: {
    x: 320,
    y: 78,
    w: 120,
    h: 44,
    label: "NEXT ROUND",
    count: 8,
    tone: "stage",
    accent: "on",
  },
  onReject1: {
    x: 320,
    y: 178,
    w: 120,
    h: 44,
    label: "REJECTED",
    count: 4,
    tone: "rejected",
  },
  offNext: {
    x: 320,
    y: 278,
    w: 120,
    h: 44,
    label: "NEXT ROUND",
    count: 9,
    tone: "stage",
    accent: "off",
  },
  offReject1: {
    x: 320,
    y: 378,
    w: 120,
    h: 44,
    label: "REJECTED",
    count: 9,
    tone: "rejected",
  },
  onInterview: {
    x: 490,
    y: 48,
    w: 120,
    h: 44,
    label: "INTERVIEW",
    count: 5,
    tone: "stage",
    accent: "on",
  },
  onReject2: {
    x: 490,
    y: 128,
    w: 120,
    h: 44,
    label: "REJECTED",
    count: 3,
    tone: "rejected",
  },
  offInterview: {
    x: 490,
    y: 248,
    w: 120,
    h: 44,
    label: "INTERVIEW",
    count: 6,
    tone: "stage",
    accent: "off",
  },
  offReject2: {
    x: 490,
    y: 328,
    w: 120,
    h: 44,
    label: "REJECTED",
    count: 3,
    tone: "rejected",
  },
  onOffer: { x: 660, y: 28, w: 120, h: 44, label: "OFFER", count: 2, tone: "offer" },
  onReject3: {
    x: 660,
    y: 108,
    w: 120,
    h: 44,
    label: "REJECTED",
    count: 3,
    tone: "rejected",
  },
  offOffer: {
    x: 660,
    y: 228,
    w: 120,
    h: 44,
    label: "OFFER",
    count: 3,
    tone: "offer",
  },
  offReject3: {
    x: 660,
    y: 308,
    w: 120,
    h: 44,
    label: "REJECTED",
    count: 3,
    tone: "rejected",
  },
};

type Edge = {
  from: string;
  to: string;
  kind: "on" | "off" | "reject" | "offer";
  main?: boolean;
};

const EDGES: Edge[] = [
  { from: "season", to: "onCampus", kind: "on", main: true },
  { from: "season", to: "offCampus", kind: "off", main: true },
  { from: "onCampus", to: "onNext", kind: "on", main: true },
  { from: "onCampus", to: "onReject1", kind: "reject" },
  { from: "onNext", to: "onInterview", kind: "on", main: true },
  { from: "onNext", to: "onReject2", kind: "reject" },
  { from: "onInterview", to: "onOffer", kind: "offer", main: true },
  { from: "onInterview", to: "onReject3", kind: "reject" },
  { from: "offCampus", to: "offNext", kind: "off", main: true },
  { from: "offCampus", to: "offReject1", kind: "reject" },
  { from: "offNext", to: "offInterview", kind: "off", main: true },
  { from: "offNext", to: "offReject2", kind: "reject" },
  { from: "offInterview", to: "offOffer", kind: "offer", main: true },
  { from: "offInterview", to: "offReject3", kind: "reject" },
];

const EDGE_COLOR: Record<Edge["kind"], string> = {
  on: "var(--ink)",
  off: "var(--faint)",
  reject: "var(--faint)",
  offer: "var(--sage)",
};

const EDGE_OPACITY: Record<Edge["kind"], number> = {
  on: 0.32,
  off: 0.36,
  reject: 0.16,
  offer: 0.32,
};

function edgePath(from: FlowNode, to: FlowNode) {
  const x1 = from.x + from.w;
  const y1 = from.y + from.h / 2;
  const x2 = to.x;
  const y2 = to.y + to.h / 2;
  const dx = Math.max(26, (x2 - x1) * 0.46);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function NodeBox({ node }: { node: FlowNode }) {
  const root = node.tone === "root";
  const offer = node.tone === "offer";
  const rejected = node.tone === "rejected";
  const fill = root
    ? "var(--ink)"
    : offer
      ? "var(--sage)"
      : rejected
        ? "var(--surface-2)"
        : "var(--surface)";
  const stroke = root
    ? "var(--ink)"
    : offer
      ? "var(--sage)"
      : rejected
        ? "var(--line)"
        : "var(--line-strong)";
  const labelColor = root
    ? "var(--bg)"
    : offer
      ? "var(--bg)"
      : "var(--muted)";
  const countColor = root
    ? "var(--bg)"
    : offer
      ? "var(--bg)"
      : rejected
        ? "var(--muted)"
        : "var(--ink)";
  const bar =
    node.accent === "on"
      ? "var(--ink)"
      : node.accent === "off"
        ? "var(--faint)"
        : "var(--line-strong)";

  return (
    <g>
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={10}
        fill={fill}
        stroke={stroke}
        strokeWidth={1}
      />
      {!root && !offer ? (
        <rect
          x={node.x + 8}
          y={node.y + 9}
          width={2.5}
          height={node.h - 18}
          rx={1.25}
          fill={bar}
          opacity={0.9}
        />
      ) : null}
      <text
        x={node.x + 15}
        y={node.y + 16}
        fill={labelColor}
        fontSize={7}
        letterSpacing="0.1em"
        opacity={root || offer ? 0.62 : 1}
        style={{ fontFamily: "var(--font-manrope)", fontWeight: 600 }}
      >
        {node.label}
      </text>
      <text
        x={node.x + 15}
        y={node.y + 35}
        fill={countColor}
        fontSize={root ? 20 : 18}
        style={{ fontFamily: "var(--font-instrument)" }}
      >
        {node.count}
      </text>
    </g>
  );
}

export function LiveFlow() {
  return (
    <svg
      viewBox="0 0 800 472"
      className="h-auto w-full min-w-[720px]"
      role="img"
      aria-label="Animated placement flow: a season branches into on-campus and off-campus tracks, then into next rounds, interviews, offers, and rejections."
    >
      <title>Animated placement flow</title>

      {EDGES.map((edge, index) => {
        const from = NODES[edge.from];
        const to = NODES[edge.to];
        if (!from || !to) return null;
        const d = edgePath(from, to);
        const color = EDGE_COLOR[edge.kind];
        return (
          <g key={`${edge.from}-${edge.to}`}>
            <path
              d={d}
              fill="none"
              stroke={color}
              strokeOpacity={EDGE_OPACITY[edge.kind]}
              strokeWidth={1.4}
              strokeDasharray="3 7"
              strokeLinecap="round"
              className="flow-line"
            />
            {edge.main ? (
              <circle r={2.1} fill="var(--sage)" opacity={0.9}>
                <animateMotion
                  dur={`${3.4 + index * 0.22}s`}
                  begin={`${index * 0.24}s`}
                  repeatCount="indefinite"
                  path={d}
                />
              </circle>
            ) : null}
          </g>
        );
      })}

      {Object.entries(NODES).map(([key, node]) => (
        <NodeBox key={key} node={node} />
      ))}

      <circle cx={NODES.season.x + NODES.season.w - 13} cy={NODES.season.y + 13} r={2.2} fill="var(--bg)" opacity={0.55}>
        <animate attributeName="opacity" values="0.25;0.9;0.25" dur="2.2s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
