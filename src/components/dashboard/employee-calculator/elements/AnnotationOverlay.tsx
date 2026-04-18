"use client";

import { useEffect, useRef, useState } from "react";
import Moveable from "react-moveable";
import { getArrow } from "perfect-arrows";
import type { ThreeAppClass } from "./ThreeAppClass";
import {
  type Annotation,
  type ArrowAnnotation,
  type ImageAnnotation,
  type PlacementMode,
  type TextAnnotation,
  type Vec3,
  newId,
  screenToWorld,
  worldToScreen,
} from "./annotations";

interface Props {
  threeScene: ThreeAppClass;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  placementMode: PlacementMode;
  setPlacementMode: (m: PlacementMode) => void;
}

const DEFAULT_TEXT_WIDTH = 160;
const DEFAULT_TEXT_HEIGHT = 40;
const DEFAULT_IMG_WIDTH = 180;
const DEFAULT_IMG_HEIGHT = 180;
const ARROW_HEAD = 14;

export default function AnnotationOverlay({
  threeScene,
  annotations,
  setAnnotations,
  placementMode,
  setPlacementMode,
}: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [, forceRender] = useState(0);
  const [draftArrow, setDraftArrow] = useState<ArrowAnnotation | null>(null);

  // Reposition on camera pan/zoom
  useEffect(() => {
    const controls = threeScene.controls;
    if (!controls) return;
    const onChange = () => forceRender((n) => n + 1);
    controls.addEventListener("change", onChange);
    return () => controls.removeEventListener("change", onChange);
  }, [threeScene]);

  // Also re-render on window resize (canvas size changes)
  useEffect(() => {
    const cb = () => forceRender((n) => n + 1);
    window.addEventListener("resize", cb);
    return () => window.removeEventListener("resize", cb);
  }, []);

  // Delete on Backspace/Delete when something is selected
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.isContentEditable) return;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        setAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
        setSelectedId(null);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, setAnnotations]);

  const overlayRect = () => overlayRef.current?.getBoundingClientRect() ?? null;

  const project = (world: Vec3) => {
    const rect = overlayRect();
    if (!rect) return { x: 0, y: 0 };
    return worldToScreen(world, threeScene.camera, rect.width, rect.height);
  };

  const unproject = (clientX: number, clientY: number): Vec3 | null => {
    const rect = overlayRect();
    if (!rect) return null;
    return screenToWorld(clientX, clientY, rect, threeScene.camera);
  };

  const isPlacing = placementMode !== null;
  const pointerEventsAllowed = isPlacing ? "auto" : "none";
  const containerCursor = placementMode === "text" ? "text" : placementMode ? "crosshair" : "default";

  // Overlay-level pointer handlers (only active during placement)
  const onOverlayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPlacing) return;
    if (e.button !== 0) return;
    const world = unproject(e.clientX, e.clientY);
    if (!world) return;

    if (placementMode === "text") {
      const id = newId();
      const text: TextAnnotation = {
        id,
        kind: "text",
        anchor: world,
        text: "",
        width: DEFAULT_TEXT_WIDTH,
        height: DEFAULT_TEXT_HEIGHT,
        rotation: 0,
        fontSize: 16,
      };
      setAnnotations((prev) => [...prev, text]);
      setSelectedId(id);
      setPlacementMode(null);
      // focus after paint
      setTimeout(() => {
        const el = overlayRef.current?.querySelector<HTMLElement>(
          `[data-ann="${id}"] [contenteditable]`
        );
        el?.focus();
      }, 0);
      return;
    }

    if (placementMode === "arrow") {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      const id = newId();
      const arrow: ArrowAnnotation = { id, kind: "arrow", from: world, to: world };
      setDraftArrow(arrow);
    }
  };

  const onOverlayPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (placementMode === "arrow" && draftArrow) {
      const world = unproject(e.clientX, e.clientY);
      if (!world) return;
      setDraftArrow({ ...draftArrow, to: world });
    }
  };

  const onOverlayPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (placementMode === "arrow" && draftArrow) {
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {}
      // Only commit if the user actually dragged some distance
      const a = project(draftArrow.from);
      const b = project(draftArrow.to);
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      if (dist >= 8) {
        setAnnotations((prev) => [...prev, draftArrow]);
        setSelectedId(draftArrow.id);
      }
      setDraftArrow(null);
      setPlacementMode(null);
    }
  };

  const updateAnnotation = (id: string, patch: Partial<Annotation>) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? ({ ...a, ...patch } as Annotation) : a))
    );
  };

  // For react-moveable: convert a screen-space delta (px) into a world anchor shift
  const screenDeltaToWorldDelta = (dx: number, dy: number, anchor: Vec3): Vec3 | null => {
    const rect = overlayRect();
    if (!rect) return null;
    const originScreen = worldToScreen(anchor, threeScene.camera, rect.width, rect.height);
    const worldNext = screenToWorld(
      rect.left + originScreen.x + dx,
      rect.top + originScreen.y + dy,
      rect,
      threeScene.camera
    );
    return worldNext;
  };

  // Find currently-selected annotation
  const selected = annotations.find((a) => a.id === selectedId);
  const selectedTarget =
    selected && selected.kind !== "arrow"
      ? (overlayRef.current?.querySelector<HTMLElement>(
          `[data-ann="${selected.id}"] .ann-frame`
        ) ?? null)
      : null;

  return (
    <div
      ref={overlayRef}
      onPointerDown={onOverlayPointerDown}
      onPointerMove={onOverlayPointerMove}
      onPointerUp={onOverlayPointerUp}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: pointerEventsAllowed,
        cursor: containerCursor,
        zIndex: 5,
      }}
    >
      {/* SVG layer — arrows + draft arrow (behind text/images) */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          overflow: "visible",
        }}
      >
        {annotations
          .filter((a): a is ArrowAnnotation => a.kind === "arrow")
          .map((a) => (
            <ArrowSvg
              key={a.id}
              arrow={a}
              project={project}
              selected={a.id === selectedId}
              onSelect={() => setSelectedId(a.id)}
              onEndpointChange={(from, to) =>
                updateAnnotation(a.id, { from, to } as Partial<Annotation>)
              }
              unproject={unproject}
              disabled={isPlacing}
            />
          ))}

        {draftArrow && <ArrowSvg arrow={draftArrow} project={project} draft />}
      </svg>

      {/* Text + image annotations */}
      {annotations.map((a) => {
        if (a.kind === "arrow") return null;
        const p = project(a.anchor);
        return (
          <div
            key={a.id}
            data-ann={a.id}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              transform: "translate(-50%, -50%)",
              pointerEvents: isPlacing ? "none" : "auto",
            }}
          >
            <div
              className="ann-frame"
              style={{
                width: a.width,
                height: a.height,
                transform: `rotate(${a.rotation}deg)`,
                transformOrigin: "center center",
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelectedId(a.id);
              }}
            >
              {a.kind === "text" ? (
                <TextAnnView
                  ann={a}
                  selected={selectedId === a.id}
                  onTextChange={(text) => updateAnnotation(a.id, { text })}
                />
              ) : (
                <ImageAnnView ann={a} />
              )}
            </div>
          </div>
        );
      })}

      {/* Moveable attaches to the currently selected text/image */}
      {selectedTarget && selected && selected.kind !== "arrow" && (
        <Moveable
          target={selectedTarget}
          draggable
          resizable
          rotatable
          throttleDrag={0}
          throttleResize={0}
          throttleRotate={0}
          origin={false}
          keepRatio={selected.kind === "image"}
          onDrag={(e) => {
            const worldNext = screenDeltaToWorldDelta(e.delta[0], e.delta[1], selected.anchor);
            if (!worldNext) return;
            updateAnnotation(selected.id, { anchor: worldNext } as Partial<Annotation>);
          }}
          onResize={(e) => {
            updateAnnotation(selected.id, {
              width: e.width,
              height: e.height,
            } as Partial<Annotation>);
            e.target.style.width = `${e.width}px`;
            e.target.style.height = `${e.height}px`;
          }}
          onRotate={(e) => {
            updateAnnotation(selected.id, {
              rotation: e.rotation,
            } as Partial<Annotation>);
          }}
        />
      )}
    </div>
  );
}

function TextAnnView({
  ann,
  selected,
  onTextChange,
}: {
  ann: TextAnnotation;
  selected: boolean;
  onTextChange: (t: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Keep DOM text in sync if the model changes (e.g. from outside).
  useEffect(() => {
    if (ref.current && ref.current.innerText !== ann.text) {
      ref.current.innerText = ann.text;
    }
  }, [ann.text]);

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onInput={(e) => onTextChange((e.target as HTMLDivElement).innerText)}
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        width: "100%",
        height: "100%",
        padding: "4px 6px",
        fontSize: ann.fontSize,
        lineHeight: 1.2,
        background: selected ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.7)",
        border: selected ? "1px solid #2563eb" : "1px dashed rgba(0,0,0,0.15)",
        borderRadius: 4,
        outline: "none",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        cursor: "text",
        userSelect: "text",
      }}
    />
  );
}

function ImageAnnView({ ann }: { ann: ImageAnnotation }) {
  return (
    <img
      src={ann.src}
      alt=""
      draggable={false}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        userSelect: "none",
        pointerEvents: "none",
      }}
    />
  );
}

function ArrowSvg({
  arrow,
  project,
  selected = false,
  onSelect,
  onEndpointChange,
  unproject,
  draft = false,
  disabled = false,
}: {
  arrow: ArrowAnnotation;
  project: (w: Vec3) => { x: number; y: number };
  selected?: boolean;
  onSelect?: () => void;
  onEndpointChange?: (from: Vec3, to: Vec3) => void;
  unproject?: (clientX: number, clientY: number) => Vec3 | null;
  draft?: boolean;
  disabled?: boolean;
}) {
  const from = project(arrow.from);
  const to = project(arrow.to);

  const [sx, sy, cx, cy, ex, ey, ae] = getArrow(from.x, from.y, to.x, to.y, {
    bow: 0.15,
    stretch: 0.5,
    padStart: 0,
    padEnd: 0,
  });
  const endAngleDeg = ae * (180 / Math.PI);
  const color = draft ? "#2563eb" : selected ? "#2563eb" : "#111827";
  const strokeWidth = selected ? 3 : 2;

  const drag = (which: "from" | "to") => (e: React.PointerEvent<SVGCircleElement>) => {
    if (!unproject || !onEndpointChange) return;
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const w = unproject(ev.clientX, ev.clientY);
      if (!w) return;
      if (which === "from") onEndpointChange(w, arrow.to);
      else onEndpointChange(arrow.from, w);
    };
    const up = (ev: PointerEvent) => {
      try {
        (e.target as Element).releasePointerCapture(ev.pointerId);
      } catch {}
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const path = `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`;

  return (
    <g
      style={{ pointerEvents: disabled ? "none" : "auto" }}
      onPointerDown={(e) => {
        if (draft) return;
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Invisible wide stroke for easier hit-testing */}
      {!draft && (
        <path
          d={path}
          stroke="transparent"
          strokeWidth={14}
          fill="none"
          style={{ cursor: "move" }}
        />
      )}
      <path d={path} stroke={color} strokeWidth={strokeWidth} fill="none" />
      <polygon
        points={`0,${-ARROW_HEAD / 2} ${ARROW_HEAD},0 0,${ARROW_HEAD / 2}`}
        fill={color}
        transform={`translate(${ex} ${ey}) rotate(${endAngleDeg})`}
      />
      {!draft && selected && (
        <>
          <circle
            cx={from.x}
            cy={from.y}
            r={6}
            fill="#fff"
            stroke="#2563eb"
            strokeWidth={2}
            style={{ cursor: "grab" }}
            onPointerDown={drag("from")}
          />
          <circle
            cx={to.x}
            cy={to.y}
            r={6}
            fill="#fff"
            stroke="#2563eb"
            strokeWidth={2}
            style={{ cursor: "grab" }}
            onPointerDown={drag("to")}
          />
        </>
      )}
    </g>
  );
}
