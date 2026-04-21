"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Moveable from "react-moveable";
import type { ThreeAppClass } from "./ThreeAppClass";
import {
  type Annotation,
  type ArrowAnnotation,
  type ImageAnnotation,
  type TextAnnotation,
  type Vec3,
  pixelsPerWorldUnit,
  screenToWorld,
  worldToScreen,
} from "./annotations";

interface Props {
  threeScene: ThreeAppClass;
  annotations: Annotation[];
  setAnnotations: React.Dispatch<React.SetStateAction<Annotation[]>>;
  selectedId: string | null;
  setSelectedId: (id: string | null) => void;
}

const ARROW_HEAD = 14;

export default function AnnotationOverlay({
  threeScene,
  annotations,
  setAnnotations,
  selectedId,
  setSelectedId,
}: Props) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [, forceRender] = useState(0);

  // Moveable target: the DOM node of the currently-selected image.
  // Text annotations use a custom drag (below) so that the contenteditable
  // stays focusable — Moveable's pointerdown preventDefault otherwise blocks
  // text editing.
  const [moveTarget, setMoveTarget] = useState<HTMLElement | null>(null);

  // Which text annotation (if any) currently holds contenteditable focus.
  // Drives the "bright bg while typing, faint bg when idle" styling.
  const [focusedId, setFocusedId] = useState<string | null>(null);

  // Snapshot captured at the start of each Moveable interaction so we can
  // compute the new anchor from the TOTAL translate, independent of React's
  // state-update timing.
  const interactionStartRef = useRef<{
    anchor: Vec3;
    screen: { x: number; y: number };
  } | null>(null);

  // Repaint on camera pan/zoom
  useEffect(() => {
    const controls = threeScene.controls;
    if (!controls) return;
    const onChange = () => forceRender((n) => n + 1);
    controls.addEventListener("change", onChange);
    return () => controls.removeEventListener("change", onChange);
  }, [threeScene]);

  // Repaint on window resize
  useEffect(() => {
    const cb = () => forceRender((n) => n + 1);
    window.addEventListener("resize", cb);
    return () => window.removeEventListener("resize", cb);
  }, []);

  // Keyboard: delete / escape when something is selected
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        setAnnotations((prev) => prev.filter((a) => a.id !== selectedId));
        setSelectedId(null);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, setAnnotations, setSelectedId]);

  // Lazy-init `createdScale` on any annotation that doesn't have one yet.
  // We do this here (rather than at creation in the parent) so we have access
  // to the overlay rect + camera. Runs synchronously before paint to avoid a
  // one-frame "wrong size" flash when adding an annotation after zooming.
  useLayoutEffect(() => {
    const rect = overlayRect();
    if (!rect || rect.width === 0) return;
    const needsInit = annotations.some((a) => a.createdScale == null);
    if (!needsInit) return;
    setAnnotations((prev) =>
      prev.map((a) => {
        if (a.createdScale != null) return a;
        const anchor = a.kind === "arrow" ? a.from : a.anchor;
        const s = pixelsPerWorldUnit(
          anchor,
          threeScene.camera,
          rect.width,
          rect.height
        );
        return { ...a, createdScale: s } as Annotation;
      })
    );
  }, [annotations, threeScene, setAnnotations]);

  // Bind Moveable to the DOM node of the selected annotation.
  // Runs after each render so when annotations are added, the new DOM node
  // is available before paint.
  useLayoutEffect(() => {
    if (!selectedId) {
      setMoveTarget(null);
      return;
    }
    const ann = annotations.find((a) => a.id === selectedId);
    if (!ann || ann.kind !== "image") {
      setMoveTarget(null);
      return;
    }
    const el = overlayRef.current?.querySelector<HTMLElement>(
      `[data-ann="${selectedId}"]`
    );
    setMoveTarget(el ?? null);
  }, [selectedId, annotations]);

  const overlayRect = () => overlayRef.current?.getBoundingClientRect() ?? null;

  const project = (world: Vec3) => {
    const rect = overlayRect();
    if (!rect) return { x: 0, y: 0 };
    return worldToScreen(world, threeScene.camera, rect.width, rect.height);
  };

  // Current px-per-world at a given anchor — used to co-scale annotations
  // with the 3D drawing.
  const pxPerWorld = (anchor: Vec3) => {
    const rect = overlayRect();
    if (!rect) return 1;
    return pixelsPerWorldUnit(anchor, threeScene.camera, rect.width, rect.height);
  };

  // Ratio between current camera scale and the scale when the annotation
  // was created. 1 means "display at stored pixel size"; >1 means zoomed in.
  const scaleFor = (a: Annotation): number => {
    const created = a.createdScale;
    if (!created) return 1;
    const anchor = a.kind === "arrow" ? a.from : a.anchor;
    const now = pxPerWorld(anchor);
    return now / created;
  };

  const unproject = (clientX: number, clientY: number): Vec3 | null => {
    const rect = overlayRect();
    if (!rect) return null;
    return screenToWorld(clientX, clientY, rect, threeScene.camera);
  };

  /** Overlay-local (x, y) pixel pair → world point. */
  const unprojectLocal = (localX: number, localY: number): Vec3 | null => {
    const rect = overlayRect();
    if (!rect) return null;
    return screenToWorld(rect.left + localX, rect.top + localY, rect, threeScene.camera);
  };

  const updateAnnotation = (id: string, patch: Partial<Annotation>) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? ({ ...a, ...patch } as Annotation) : a))
    );
  };

  const selected = annotations.find((a) => a.id === selectedId) ?? null;

  return (
    <div
      ref={overlayRef}
      style={{
        position: "absolute",
        inset: 0,
        // The overlay itself never captures pointer events; individual
        // annotation divs opt-in via pointerEvents: "auto".
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      {/* Arrows */}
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
              scale={scaleFor(a)}
              project={project}
              selected={a.id === selectedId}
              onSelect={() => setSelectedId(a.id)}
              onEndpointChange={(from, to) =>
                updateAnnotation(a.id, { from, to } as Partial<Annotation>)
              }
              unproject={unproject}
            />
          ))}
      </svg>

      {/* Text + image annotations — single div each, Moveable-ready */}
      {annotations.map((a) => {
        if (a.kind === "arrow") return null;
        const p = project(a.anchor);
        const isSelected = selectedId === a.id;
        const s = scaleFor(a);
        const w = a.width * s;
        const h = a.height * s;
        return (
          <div
            key={a.id}
            data-ann={a.id}
            style={{
              position: "absolute",
              // Text auto-grows in height with its content; images stay at
              // their explicit width/height (they're resizable via Moveable).
              // We center the element on its anchor using translate(-50%,-50%)
              // so the anchor stays put as the text's height changes.
              ...(a.kind === "text"
                ? {
                    left: p.x,
                    top: p.y,
                    width: w,
                    minHeight: h,
                    transform: `translate(-50%, -50%) rotate(${a.rotation}deg)`,
                  }
                : {
                    left: p.x - w / 2,
                    top: p.y - h / 2,
                    width: w,
                    height: h,
                    transform: `rotate(${a.rotation}deg)`,
                  }),
              transformOrigin: "center center",
              cursor: isSelected ? "move" : "pointer",
              pointerEvents: "auto",
              boxSizing: "border-box",
              // Selection outline (outside the element so it doesn't affect
              // size). For text we also give it a visible background so the
              // outline and move-cursor hit area are obvious.
              outline: isSelected ? "1px solid #2563eb" : undefined,
              outlineOffset: isSelected ? 1 : undefined,
              ...(a.kind === "text"
                ? {
                    // Bright white while actively typing; faint 20% white
                    // otherwise so the text stays legible without a
                    // visible box crowding the drawing.
                    background:
                      focusedId === a.id
                        ? "rgba(255,255,255,0.95)"
                        : "rgba(255,255,255,0.2)",
                    borderRadius: 4,
                    padding: 4,
                  }
                : null),
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              setSelectedId(a.id);

              // Images defer drag/resize/rotate to Moveable — nothing else
              // to do here.
              if (a.kind !== "text") return;

              // Text: custom drag. Click-no-move lets the contenteditable
              // keep focus so the user can type. Only once the pointer moves
              // past a small threshold do we blur the text and start moving
              // the annotation.
              const startClientX = e.clientX;
              const startClientY = e.clientY;
              const startScreen = project(a.anchor);
              const threshold = 4;
              let dragging = false;

              const onMove = (ev: PointerEvent) => {
                const dx = ev.clientX - startClientX;
                const dy = ev.clientY - startClientY;
                if (
                  !dragging &&
                  (Math.abs(dx) > threshold || Math.abs(dy) > threshold)
                ) {
                  dragging = true;
                  if (document.activeElement instanceof HTMLElement) {
                    document.activeElement.blur();
                  }
                  window.getSelection()?.removeAllRanges();
                }
                if (dragging) {
                  ev.preventDefault();
                  const newWorld = unprojectLocal(
                    startScreen.x + dx,
                    startScreen.y + dy
                  );
                  if (newWorld) {
                    updateAnnotation(a.id, {
                      anchor: newWorld,
                    } as Partial<Annotation>);
                  }
                }
              };
              const onUp = () => {
                window.removeEventListener("pointermove", onMove);
                window.removeEventListener("pointerup", onUp);
              };
              window.addEventListener("pointermove", onMove);
              window.addEventListener("pointerup", onUp);
            }}
          >
            {a.kind === "text" ? (
              <TextAnnView
                ann={a}
                scale={s}
                onTextChange={(text) => updateAnnotation(a.id, { text })}
                onFocus={() => setFocusedId(a.id)}
                onBlur={() =>
                  setFocusedId((cur) => (cur === a.id ? null : cur))
                }
              />
            ) : (
              <ImageAnnView ann={a} />
            )}
          </div>
        );
      })}

      {/* Moveable: drag / resize / rotate the currently selected annotation.
          Pattern: let Moveable mutate the DOM during the interaction (fast,
          no re-renders mid-drag), then commit the result to React state on
          end. This avoids the React-render-vs-Moveable-transform race that
          makes resize feel broken. */}
      {moveTarget && selected && selected.kind === "image" && (
        <Moveable
          // The key includes the committed geometry so Moveable remounts
          // after each drag/resize/rotate — this forces its outline/handles
          // to re-read the target's new DOMRect. Without this the handles
          // stay at the pre-drag position until the next interaction, which
          // also makes corner handles unclickable (clicks hit the image
          // body instead).
          key={`${selected.id}-${selected.anchor.x.toFixed(3)}-${selected.anchor.y.toFixed(3)}-${selected.anchor.z.toFixed(3)}-${selected.width}-${selected.height}-${selected.rotation}`}
          target={moveTarget}
          draggable
          resizable
          rotatable
          origin={false}
          throttleDrag={0}
          throttleResize={0}
          throttleRotate={0}
          renderDirections={["nw", "ne", "sw", "se"]}
          onDragStart={() => {
            interactionStartRef.current = {
              anchor: selected.anchor,
              screen: project(selected.anchor),
            };
          }}
          onDrag={(e) => {
            // Use Moveable's computed transform so its outline/handles
            // stay in sync with the moving target.
            e.target.style.transform = e.transform;
          }}
          onDragEnd={(e) => {
            const start = interactionStartRef.current;
            interactionStartRef.current = null;
            const lastEvent = e.lastEvent as { translate?: [number, number] } | undefined;
            if (!start || !lastEvent?.translate) {
              // Reset visual transform in case no movement
              (e.target as HTMLElement).style.transform = `rotate(${selected.rotation}deg)`;
              return;
            }
            const newWorld = unprojectLocal(
              start.screen.x + lastEvent.translate[0],
              start.screen.y + lastEvent.translate[1]
            );
            if (newWorld) {
              updateAnnotation(selected.id, { anchor: newWorld } as Partial<Annotation>);
            }
            // Transform will be re-applied from state on next render
            (e.target as HTMLElement).style.transform = `rotate(${selected.rotation}deg)`;
          }}
          onResizeStart={() => {
            interactionStartRef.current = {
              anchor: selected.anchor,
              screen: project(selected.anchor),
            };
          }}
          onResize={(e) => {
            // DOM mutation only — state commits on end.
            const target = e.target as HTMLElement;
            target.style.width = `${e.width}px`;
            target.style.height = `${e.height}px`;
            target.style.transform = e.drag.transform;
          }}
          onResizeEnd={(e) => {
            const start = interactionStartRef.current;
            interactionStartRef.current = null;
            const lastEvent = e.lastEvent as
              | {
                  width?: number;
                  height?: number;
                  drag?: { translate?: [number, number] };
                }
              | undefined;
            const target = e.target as HTMLElement;
            if (!lastEvent) {
              target.style.transform = `rotate(${selected.rotation}deg)`;
              return;
            }
            // e.width / e.height are the resized pixel dimensions as
            // displayed (i.e. already scaled by scaleFor). Divide back out
            // so we store the logical, createdScale-relative size.
            const s = scaleFor(selected) || 1;
            const displayedW = lastEvent.width ?? selected.width * s;
            const displayedH = lastEvent.height ?? selected.height * s;
            const patch: Partial<Annotation> = {
              width: Math.max(12, displayedW / s),
              height: Math.max(12, displayedH / s),
            } as Partial<Annotation>;
            if (start && lastEvent.drag?.translate) {
              const newWorld = unprojectLocal(
                start.screen.x + lastEvent.drag.translate[0],
                start.screen.y + lastEvent.drag.translate[1]
              );
              if (newWorld) (patch as { anchor?: Vec3 }).anchor = newWorld;
            }
            updateAnnotation(selected.id, patch);
            target.style.transform = `rotate(${selected.rotation}deg)`;
          }}
          onRotate={(e) => {
            (e.target as HTMLElement).style.transform = e.transform;
          }}
          onRotateEnd={(e) => {
            const lastEvent = e.lastEvent as { rotate?: number } | undefined;
            if (lastEvent?.rotate != null) {
              updateAnnotation(selected.id, {
                rotation: lastEvent.rotate,
              } as Partial<Annotation>);
            }
          }}
        />
      )}
    </div>
  );
}

function TextAnnView({
  ann,
  scale,
  onTextChange,
  onFocus,
  onBlur,
}: {
  ann: TextAnnotation;
  scale: number;
  onTextChange: (t: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  // Sync DOM text if model changes externally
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
      onFocus={onFocus}
      onBlur={onBlur}
      style={{
        width: "100%",
        minHeight: "100%",
        fontSize: ann.fontSize * scale,
        lineHeight: 1.2,
        outline: "none",
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        cursor: "text",
        userSelect: "text",
        boxSizing: "border-box",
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
        display: "block",
      }}
    />
  );
}

function ArrowSvg({
  arrow,
  scale,
  project,
  selected = false,
  onSelect,
  onEndpointChange,
  unproject,
}: {
  arrow: ArrowAnnotation;
  scale: number;
  project: (w: Vec3) => { x: number; y: number };
  selected?: boolean;
  onSelect?: () => void;
  onEndpointChange?: (from: Vec3, to: Vec3) => void;
  unproject?: (clientX: number, clientY: number) => Vec3 | null;
}) {
  const from = project(arrow.from);
  const to = project(arrow.to);
  const endAngleDeg = Math.atan2(to.y - from.y, to.x - from.x) * (180 / Math.PI);
  const color = selected ? "#2563eb" : "#111827";
  const strokeWidth = (selected ? 3 : 2) * scale;
  const head = ARROW_HEAD * scale;

  const dragEndpoint =
    (which: "from" | "to") => (e: React.PointerEvent<SVGCircleElement>) => {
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

  const dragBody = (e: React.PointerEvent<SVGLineElement>) => {
    // The body's pointerdown stops propagation, so make sure the arrow
    // gets selected here — otherwise clicking the line does nothing visible.
    onSelect?.();
    if (!unproject || !onEndpointChange) return;
    e.stopPropagation();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startFrom = arrow.from;
    const startTo = arrow.to;
    (e.target as Element).setPointerCapture(e.pointerId);

    const move = (ev: PointerEvent) => {
      const startW = unproject(startClientX, startClientY);
      const nowW = unproject(ev.clientX, ev.clientY);
      if (!startW || !nowW) return;
      const dx = nowW.x - startW.x;
      const dy = nowW.y - startW.y;
      const dz = nowW.z - startW.z;
      onEndpointChange(
        { x: startFrom.x + dx, y: startFrom.y + dy, z: startFrom.z + dz },
        { x: startTo.x + dx, y: startTo.y + dy, z: startTo.z + dz }
      );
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

  return (
    <g
      style={{ pointerEvents: "auto" }}
      onPointerDown={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Invisible fat hit area for easier selection + body drag */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke="transparent"
        strokeWidth={16}
        style={{ cursor: selected ? "move" : "pointer" }}
        onPointerDown={dragBody}
      />
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth={strokeWidth}
        pointerEvents="none"
      />
      <polygon
        points={`0,${-head / 2} ${head},0 0,${head / 2}`}
        fill={color}
        transform={`translate(${to.x} ${to.y}) rotate(${endAngleDeg})`}
        pointerEvents="none"
      />
      {selected && (
        <>
          <circle
            cx={from.x}
            cy={from.y}
            r={6}
            fill="#fff"
            stroke="#2563eb"
            strokeWidth={2}
            style={{ cursor: "grab" }}
            onPointerDown={dragEndpoint("from")}
          />
          <circle
            cx={to.x}
            cy={to.y}
            r={6}
            fill="#fff"
            stroke="#2563eb"
            strokeWidth={2}
            style={{ cursor: "grab" }}
            onPointerDown={dragEndpoint("to")}
          />
        </>
      )}
    </g>
  );
}
