"use client";

import { useRef, useState, type FocusEvent, type MouseEvent } from "react";
import { GitBranch } from "lucide-react";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FlowLane } from "@/lib/types";

type Variant = "full" | "compact";

type NodeDatum = {
  label: string;
  count: number;
  pct: number;
  definition: string;
  detail?: string;
  accent: string;
  x: number;
  y: number;
  w: number;
  h: number;
  outcome?: boolean;
};

type Tip = {
  label: string;
  count: number;
  pct: number;
  definition: string;
  detail?: string;
  x: number;
  y: number;
};

const VIEW_W = 1040;
const COMPACT_VIEW_W = 860;
const NODE_W = 138;
const OUT_W = 144;
const OUT_H = 46;
const FULL_LANE_H = 260;
const COMPACT_LANE_H = 92;
const LANE_GAP = 18;
const PAD_TOP = 42;

const FULL_X = [20, 222, 424, 640, 850];
const COMPACT_X = [20, 230, 440, 650];

const CATEGORY_COLOR = {
  on_campus: "var(--blue)",
  off_campus: "var(--violet)",
};

const OUTCOME_COLOR = {
  offered: "var(--emerald)",
  notOffered: "var(--muted)",
  inProgress: "var(--sky)",
  withdrawn: "var(--amber)",
  accepted: "var(--emerald)",
  declined: "var(--red)",
  awaiting: "var(--amber)",
};

const DEFINITIONS = {
  applied: "Every application logged in this category.",
  nextRounds:
    "Applications that reached at least one round beyond applying. On-campus includes a passed shortlist.",
  interview:
    "Applications with at least one reached screening, technical, managerial, or HR interview.",
  offered: "Applications with an offer, whether pending, accepted, or declined.",
  notOffered:
    "Rejected, no response, or not shortlisted. Hover for the breakdown.",
  inProgress: "Applications still active.",
  withdrawn: "Applications you withdrew.",
  accepted: "Offers you accepted.",
  declined: "Offers you declined.",
  awaiting: "Offers still awaiting your decision.",
};

function edgePath(x1: number, y1: number, x2: number, y2: number) {
  const dx = Math.max(30, (x2 - x1) * 0.48);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

function edgeWidth(count: number, total: number) {
  if (count <= 0) return 0;
  const ratio = total > 0 ? count / total : 0;
  return Math.max(1.6, Math.min(9, ratio * 13));
}

function FlowNode({
  node,
  onShow,
  onHide,
}: {
  node: NodeDatum;
  onShow: (event: MouseEvent<SVGGElement> | FocusEvent<SVGGElement>, node: NodeDatum) => void;
  onHide: () => void;
}) {
  const textY = node.outcome ? node.y + 18 : node.y + 21;
  const countY = node.outcome ? node.y + 37 : node.y + 47;

  return (
    <g
      tabIndex={0}
      role="button"
      aria-label={`${node.label}: ${node.count}, ${formatPercent(node.pct)} of applied. ${node.definition}`}
      onMouseEnter={(event) => onShow(event, node)}
      onMouseMove={(event) => onShow(event, node)}
      onMouseLeave={onHide}
      onFocus={(event) => onShow(event, node)}
      onBlur={onHide}
      className="cursor-default outline-none"
    >
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={12}
        fill="var(--surface)"
        stroke="var(--line)"
        strokeWidth={1}
      />
      <rect
        x={node.x + 8}
        y={node.y + 10}
        width={3}
        height={node.h - 20}
        rx={1.5}
        fill={node.accent}
        opacity={0.85}
      />
      <text
        x={node.x + 18}
        y={textY}
        fill="var(--muted)"
        fontSize={8.5}
        fontWeight={400}
        letterSpacing="0.08em"
        style={{ fontFamily: "var(--font-manrope)", textTransform: "uppercase" }}
      >
        {node.label}
      </text>
      <text
        x={node.x + 18}
        y={countY}
        fill="var(--ink)"
        fontSize={node.outcome ? 17 : 21}
        fontWeight={400}
        style={{ fontFamily: "var(--font-instrument)" }}
      >
        {node.count}
      </text>
      <text
        x={node.x + node.w - 13}
        y={countY}
        textAnchor="end"
        fill="var(--faint)"
        fontSize={8.5}
        style={{ fontFamily: "var(--font-jetbrains)" }}
      >
        {formatPercent(node.pct)}
      </text>
    </g>
  );
}

export function PlacementFlow({
  lanes,
  variant = "full",
  className,
}: {
  lanes: FlowLane[];
  variant?: Variant;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const full = variant === "full";
  const viewWidth = full ? VIEW_W : COMPACT_VIEW_W;
  const laneHeight = full ? FULL_LANE_H : COMPACT_LANE_H;
  const stageH = full ? 60 : 52;
  const totalApplied = lanes.reduce((sum, lane) => sum + lane.counts.applied, 0);
  const height = PAD_TOP + lanes.length * (laneHeight + LANE_GAP) - LANE_GAP + 14;

  if (totalApplied === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface/40 px-6 py-14 text-center",
          className,
        )}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-surface text-muted">
          <GitBranch size={18} strokeWidth={1.6} />
        </div>
        <p className="font-display text-base font-normal text-ink">
          No applications in the flow yet
        </p>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">
          Add your first application and the pipelines will start drawing
          themselves here.
        </p>
      </div>
    );
  }

  function show(
    event: MouseEvent<SVGGElement> | FocusEvent<SVGGElement>,
    node: NodeDatum,
  ) {
    const parent = containerRef.current?.getBoundingClientRect();
    if (!parent) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const center = rect.left - parent.left + rect.width / 2;
    const x = Math.min(
      Math.max(center, 128),
      Math.max(128, parent.width - 128),
    );
    setTip({
      label: node.label,
      count: node.count,
      pct: node.pct,
      definition: node.definition,
      detail: node.detail,
      x,
      y: rect.top - parent.top - 8,
    });
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div className="no-scrollbar overflow-x-auto">
        <svg
          viewBox={`0 0 ${viewWidth} ${height}`}
          className={cn(
            "h-auto w-full",
            full ? "min-w-[920px]" : "min-w-[520px]",
          )}
          role="group"
          aria-label="Placement flow from applications to outcomes"
        >
          {lanes.map((lane, laneIndex) => {
            const laneTop = PAD_TOP + laneIndex * (laneHeight + LANE_GAP);
            const baseline = laneTop + laneHeight / 2;
            const color = CATEGORY_COLOR[lane.category];
            const { counts } = lane;
            const categoryLabel =
              lane.category === "on_campus" ? "On-campus" : "Off-campus";
            const stageY = baseline - stageH / 2;

            if (counts.applied === 0) {
              return (
                <g key={lane.category}>
                  <circle cx={26} cy={laneTop + 8} r={3} fill={color} />
                  <text
                    x={36}
                    y={laneTop + 12}
                    fill="var(--muted)"
                    fontSize={9}
                    fontWeight={400}
                    letterSpacing="0.12em"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {categoryLabel.toUpperCase()}
                  </text>
                  <text
                    x={viewWidth / 2}
                    y={baseline}
                    textAnchor="middle"
                    fill="var(--faint)"
                    fontSize={11}
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    No applications in this pipeline yet.
                  </text>
                  {laneIndex < lanes.length - 1 ? (
                    <line
                      x1={20}
                      y1={laneTop + laneHeight + LANE_GAP / 2}
                      x2={viewWidth - 20}
                      y2={laneTop + laneHeight + LANE_GAP / 2}
                      stroke="var(--line)"
                      strokeWidth={1}
                    />
                  ) : null}
                </g>
              );
            }

            if (!full) {
              const x = COMPACT_X;
              const offeredY = baseline - stageH / 2;
              return (
                <g key={lane.category}>
                  <circle cx={26} cy={laneTop + 8} r={3} fill={color} />
                  <text
                    x={36}
                    y={laneTop + 12}
                    fill="var(--muted)"
                    fontSize={9}
                    fontWeight={400}
                    letterSpacing="0.12em"
                    style={{ fontFamily: "var(--font-manrope)" }}
                  >
                    {categoryLabel.toUpperCase()}
                  </text>
                  {counts.nextRounds > 0 ? (
                    <path
                      d={edgePath(
                        x[0] + NODE_W,
                        baseline,
                        x[1],
                        baseline,
                      )}
                      fill="none"
                      stroke={color}
                      strokeOpacity={0.28}
                      strokeWidth={edgeWidth(counts.nextRounds, counts.applied)}
                      strokeLinecap="round"
                    />
                  ) : null}
                  {counts.interview > 0 ? (
                    <path
                      d={edgePath(
                        x[1] + NODE_W,
                        baseline,
                        x[2],
                        baseline,
                      )}
                      fill="none"
                      stroke={color}
                      strokeOpacity={0.28}
                      strokeWidth={edgeWidth(counts.interview, counts.applied)}
                      strokeLinecap="round"
                    />
                  ) : null}
                  {counts.offered > 0 ? (
                    <path
                      d={edgePath(
                        x[2] + NODE_W,
                        baseline,
                        x[3],
                        baseline,
                      )}
                      fill="none"
                      stroke={OUTCOME_COLOR.offered}
                      strokeOpacity={0.3}
                      strokeWidth={edgeWidth(counts.offered, counts.applied)}
                      strokeLinecap="round"
                    />
                  ) : null}
                  <FlowNode
                    node={{
                      label: "Applied",
                      count: counts.applied,
                      pct: 1,
                      definition: DEFINITIONS.applied,
                      accent: color,
                      x: x[0],
                      y: offeredY,
                      w: NODE_W,
                      h: stageH,
                    }}
                    onShow={show}
                    onHide={() => setTip(null)}
                  />
                  <FlowNode
                    node={{
                      label: "Next rounds",
                      count: counts.nextRounds,
                      pct: counts.applied ? counts.nextRounds / counts.applied : 0,
                      definition: DEFINITIONS.nextRounds,
                      accent: color,
                      x: x[1],
                      y: offeredY,
                      w: NODE_W,
                      h: stageH,
                    }}
                    onShow={show}
                    onHide={() => setTip(null)}
                  />
                  <FlowNode
                    node={{
                      label: "Interview call",
                      count: counts.interview,
                      pct: counts.applied ? counts.interview / counts.applied : 0,
                      definition: DEFINITIONS.interview,
                      accent: color,
                      x: x[2],
                      y: offeredY,
                      w: NODE_W,
                      h: stageH,
                    }}
                    onShow={show}
                    onHide={() => setTip(null)}
                  />
                  <FlowNode
                    node={{
                      label: "Offered",
                      count: counts.offered,
                      pct: counts.applied ? counts.offered / counts.applied : 0,
                      definition: DEFINITIONS.offered,
                      detail: `${counts.accepted} accepted · ${counts.declined} declined · ${counts.offerPending} awaiting`,
                      accent: OUTCOME_COLOR.offered,
                      x: x[3],
                      y: offeredY,
                      w: NODE_W,
                      h: stageH,
                    }}
                    onShow={show}
                    onHide={() => setTip(null)}
                  />
                  {laneIndex < lanes.length - 1 ? (
                    <line
                      x1={20}
                      y1={laneTop + laneHeight + LANE_GAP / 2}
                      x2={viewWidth - 20}
                      y2={laneTop + laneHeight + LANE_GAP / 2}
                      stroke="var(--line)"
                      strokeWidth={1}
                    />
                  ) : null}
                </g>
              );
            }

            const [appliedX, nextX, interviewX, outcomeX, decisionX] = FULL_X;
            const outcomeCenters = {
              offered: baseline - 88,
              notOffered: baseline - 30,
              inProgress: baseline + 28,
              withdrawn: baseline + 86,
            };
            const decisionCenters = {
              accepted: baseline - 58,
              declined: baseline,
              awaiting: baseline + 58,
            };

            const outcomeNodes: NodeDatum[] = [
              {
                label: "Offered",
                count: counts.offered,
                pct: counts.offered / counts.applied,
                definition: DEFINITIONS.offered,
                detail: `${counts.accepted} accepted · ${counts.declined} declined · ${counts.offerPending} awaiting`,
                accent: OUTCOME_COLOR.offered,
                x: outcomeX,
                y: outcomeCenters.offered - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
              {
                label: "Not offered",
                count: counts.notOffered,
                pct: counts.notOffered / counts.applied,
                definition: DEFINITIONS.notOffered,
                detail: `${counts.notOfferedBreakdown.rejected} rejected · ${counts.notOfferedBreakdown.noResponse} no response · ${counts.notOfferedBreakdown.notShortlisted} not shortlisted`,
                accent: OUTCOME_COLOR.notOffered,
                x: outcomeX,
                y: outcomeCenters.notOffered - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
              {
                label: "In progress",
                count: counts.inProgress,
                pct: counts.inProgress / counts.applied,
                definition: DEFINITIONS.inProgress,
                accent: OUTCOME_COLOR.inProgress,
                x: outcomeX,
                y: outcomeCenters.inProgress - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
              {
                label: "Withdrawn",
                count: counts.withdrawn,
                pct: counts.withdrawn / counts.applied,
                definition: DEFINITIONS.withdrawn,
                accent: OUTCOME_COLOR.withdrawn,
                x: outcomeX,
                y: outcomeCenters.withdrawn - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
            ].filter((node) => node.count > 0);

            const decisionNodes: NodeDatum[] = [
              {
                label: "Accepted",
                count: counts.accepted,
                pct: counts.accepted / counts.applied,
                definition: DEFINITIONS.accepted,
                accent: OUTCOME_COLOR.accepted,
                x: decisionX,
                y: decisionCenters.accepted - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
              {
                label: "Declined",
                count: counts.declined,
                pct: counts.declined / counts.applied,
                definition: DEFINITIONS.declined,
                accent: OUTCOME_COLOR.declined,
                x: decisionX,
                y: decisionCenters.declined - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
              {
                label: "Awaiting",
                count: counts.offerPending,
                pct: counts.offerPending / counts.applied,
                definition: DEFINITIONS.awaiting,
                accent: OUTCOME_COLOR.awaiting,
                x: decisionX,
                y: decisionCenters.awaiting - OUT_H / 2,
                w: OUT_W,
                h: OUT_H,
                outcome: true,
              },
            ].filter((node) => node.count > 0);

            return (
              <g key={lane.category}>
                <circle cx={26} cy={laneTop + 8} r={3} fill={color} />
                <text
                  x={36}
                  y={laneTop + 12}
                  fill="var(--muted)"
                  fontSize={9}
                  fontWeight={400}
                  letterSpacing="0.12em"
                  style={{ fontFamily: "var(--font-manrope)" }}
                >
                  {categoryLabel.toUpperCase()}
                </text>

                {counts.nextRounds > 0 ? (
                  <path
                    d={edgePath(appliedX + NODE_W, baseline, nextX, baseline)}
                    fill="none"
                    stroke={color}
                    strokeOpacity={0.28}
                    strokeWidth={edgeWidth(counts.nextRounds, counts.applied)}
                    strokeLinecap="round"
                  />
                ) : null}
                {counts.interview > 0 ? (
                  <path
                    d={edgePath(nextX + NODE_W, baseline, interviewX, baseline)}
                    fill="none"
                    stroke={color}
                    strokeOpacity={0.28}
                    strokeWidth={edgeWidth(counts.interview, counts.applied)}
                    strokeLinecap="round"
                  />
                ) : null}
                {outcomeNodes.map((node) => (
                  <path
                    key={`edge-${node.label}`}
                    d={edgePath(
                      interviewX + NODE_W,
                      baseline,
                      outcomeX,
                      node.y + OUT_H / 2,
                    )}
                    fill="none"
                    stroke={node.accent}
                    strokeOpacity={0.22}
                    strokeWidth={edgeWidth(node.count, counts.applied)}
                    strokeLinecap="round"
                  />
                ))}
                {counts.offered > 0
                  ? decisionNodes.map((node) => (
                      <path
                        key={`decision-edge-${node.label}`}
                        d={edgePath(
                          outcomeX + OUT_W,
                          outcomeCenters.offered,
                          decisionX,
                          node.y + OUT_H / 2,
                        )}
                        fill="none"
                        stroke={node.accent}
                        strokeOpacity={0.22}
                        strokeWidth={edgeWidth(node.count, counts.applied)}
                        strokeLinecap="round"
                      />
                    ))
                  : null}

                <FlowNode
                  node={{
                    label: "Applied",
                    count: counts.applied,
                    pct: 1,
                    definition: DEFINITIONS.applied,
                    accent: color,
                    x: appliedX,
                    y: stageY,
                    w: NODE_W,
                    h: stageH,
                  }}
                  onShow={show}
                  onHide={() => setTip(null)}
                />
                <FlowNode
                  node={{
                    label: "Next rounds",
                    count: counts.nextRounds,
                    pct: counts.nextRounds / counts.applied,
                    definition: DEFINITIONS.nextRounds,
                    accent: color,
                    x: nextX,
                    y: stageY,
                    w: NODE_W,
                    h: stageH,
                  }}
                  onShow={show}
                  onHide={() => setTip(null)}
                />
                <FlowNode
                  node={{
                    label: "Interview call",
                    count: counts.interview,
                    pct: counts.interview / counts.applied,
                    definition: DEFINITIONS.interview,
                    accent: color,
                    x: interviewX,
                    y: stageY,
                    w: NODE_W,
                    h: stageH,
                  }}
                  onShow={show}
                  onHide={() => setTip(null)}
                />
                {outcomeNodes.map((node) => (
                  <FlowNode
                    key={node.label}
                    node={node}
                    onShow={show}
                    onHide={() => setTip(null)}
                  />
                ))}
                {decisionNodes.map((node) => (
                  <FlowNode
                    key={node.label}
                    node={node}
                    onShow={show}
                    onHide={() => setTip(null)}
                  />
                ))}

                {laneIndex < lanes.length - 1 ? (
                  <line
                    x1={20}
                    y1={laneTop + laneHeight + LANE_GAP / 2}
                     x2={viewWidth - 20}
                    y2={laneTop + laneHeight + LANE_GAP / 2}
                    stroke="var(--line)"
                    strokeWidth={1}
                  />
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      {tip ? (
        <div
          className="pointer-events-none absolute z-20 w-60 -translate-x-1/2 -translate-y-full rounded-xl border border-line bg-surface px-3.5 py-3 shadow-float"
          style={{
            left: tip.x,
            top: Math.max(tip.y, 0),
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-ink">
              {tip.label}
            </p>
            <p className="font-mono text-[10px] text-faint">
              {formatPercent(tip.pct)}
            </p>
          </div>
          <p className="mt-1 font-display text-2xl font-normal leading-none text-ink">
            {tip.count}
          </p>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">{tip.definition}</p>
          {tip.detail ? (
            <p className="mt-1.5 border-t border-line pt-1.5 text-[10px] leading-relaxed text-faint">
              {tip.detail}
            </p>
          ) : null}
        </div>
      ) : null}

      {full ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-1">
          {[
            ["var(--blue)", "On-campus"],
            ["var(--violet)", "Off-campus"],
            ["var(--sky)", "In progress"],
            ["var(--amber)", "Withdrawn / awaiting"],
            ["var(--red)", "Declined"],
          ].map(([color, label]) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 text-[10px] text-faint"
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: color }}
              />
              {label}
            </span>
          ))}
          <span className="ml-auto hidden text-[10px] text-faint sm:inline">
            Cumulative reach · hover a node for its definition
          </span>
        </div>
      ) : null}
    </div>
  );
}
