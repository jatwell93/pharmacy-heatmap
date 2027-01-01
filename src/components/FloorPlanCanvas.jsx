import { useEffect, useMemo, useRef, useState } from "react";
import { drawPlan, renderHeatmap } from "../mapping/draw-plan.js";
import { clientToIntrinsicPoint, hitTestVertex } from "../mapping/geometry.js";
import {
  beginPointerSession,
  completePointerSession,
  pointerDelta,
  updatePointerSession,
} from "../mapping/canvas-interaction.js";
import { canvasFont } from "../theme.js";

const INITIAL_VIEW = { zoom: 1, pan: { x: 0, y: 0 } };

// Zoom one step, keeping the point at (clientX, clientY) still.
function zoomView(view, canvas, { clientX, clientY, deltaY }) {
  const rect = canvas.getBoundingClientRect();
  const mouseX = (clientX - rect.left) * (canvas.width / rect.width);
  const mouseY = (clientY - rect.top) * (canvas.height / rect.height);
  const zoom = Math.max(0.1, Math.min(5, view.zoom * (deltaY < 0 ? 1.1 : 1 / 1.1)));
  const ratio = zoom / view.zoom;
  return {
    zoom,
    pan: { x: mouseX - (mouseX - view.pan.x) * ratio, y: mouseY - (mouseY - view.pan.y) * ratio },
  };
}

// Mount with a new `key` for each floor plan so that zoom and pan start fresh.
export default function FloorPlanCanvas({
  floorPlan,
  departments,
  activeDepartment,
  selectedVertexId,
  mode,
  showSales,
  maxSales,
  heatmapVisible,
  blurRadius,
  heatmapOpacity,
  onSelectVertex,
  onAppendVertex,
}) {
  const [view, setView] = useState(INITIAL_VIEW);
  const [fontsReady, setFontsReady] = useState(false);
  const [stageSize, setStageSize] = useState("");
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const pointerSessionRef = useRef(null);

  // Canvas text does not repaint when a web font arrives, so redraw once it has.
  useEffect(() => {
    document.fonts?.load(`600 14px ${canvasFont}`).then(() => setFontsReady(true), () => {});
  }, []);

  // Built once per data or slider change, not on every pan or zoom.
  const heatmap = useMemo(() => {
    if (!departments.length || !maxSales || !heatmapVisible) return null;
    return renderHeatmap({
      width: floorPlan.width,
      height: floorPlan.height,
      departments,
      maxSales,
      blurRadius,
      opacity: heatmapOpacity,
    });
  }, [floorPlan, departments, maxSales, heatmapVisible, blurRadius, heatmapOpacity]);

  // Refit the plan when the window or layout changes size.
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) => {
      setStageSize(`${entry.contentRect.width}x${entry.contentRect.height}`);
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.width = floorPlan.width;
    canvas.height = floorPlan.height;
    const bounds = containerRef.current.getBoundingClientRect();
    const fit = Math.min(Math.max(bounds.width, 240) / floorPlan.width, Math.max(bounds.height, 240) / floorPlan.height);
    canvas.style.width = `${Math.max(1, floorPlan.width * fit)}px`;
    canvas.style.height = `${Math.max(1, floorPlan.height * fit)}px`;
    drawPlan(context, {
      floorPlan,
      heatmap,
      heatmapOpacity,
      departments,
      activeDepartment,
      selectedVertexId,
      showSales,
      pan: view.pan,
      zoom: view.zoom,
      // One screen pixel in image pixels, so labels and markers stay legible at any fit or zoom.
      unit: 1 / (view.zoom * fit),
    });
  }, [activeDepartment, departments, floorPlan, fontsReady, heatmap, heatmapOpacity, selectedVertexId, showSales, stageSize, view]);

  // Added by hand because React's onWheel is passive and cannot stop the page scrolling.
  useEffect(() => {
    const canvas = canvasRef.current;
    const onWheel = (event) => {
      event.preventDefault();
      const { clientX, clientY, deltaY } = event;
      setView((current) => zoomView(current, canvas, { clientX, clientY, deltaY }));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  const zoomBy = (direction) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const centre = { clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2, deltaY: direction };
    setView((current) => zoomView(current, canvas, centre));
  };

  const canvasGeometry = (event) => {
    const canvas = canvasRef.current;
    return {
      rect: canvas.getBoundingClientRect(),
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
      pan: view.pan,
      zoom: view.zoom,
      imageWidth: floorPlan.width,
      imageHeight: floorPlan.height,
      clientX: event.clientX,
      clientY: event.clientY,
    };
  };

  const handlePointerDown = (event) => {
    const geometry = canvasGeometry(event);
    const hit = activeDepartment
      ? hitTestVertex({ ...geometry, vertices: activeDepartment.vertices })
      : null;
    pointerSessionRef.current = beginPointerSession(event, hit?.id);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const session = pointerSessionRef.current;
    if (!session || event.pointerId !== session.pointerId) return;
    const delta = pointerDelta(session, event);
    const next = updatePointerSession(session, event);
    pointerSessionRef.current = next;
    if (mode !== "view" || !next.moved) return;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = delta.x * (canvas.width / rect.width);
    const y = delta.y * (canvas.height / rect.height);
    setView((current) => ({ ...current, pan: { x: current.pan.x + x, y: current.pan.y + y } }));
  };

  const clearPointer = (event) => {
    if (pointerSessionRef.current?.pointerId !== event.pointerId) return;
    pointerSessionRef.current = null;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };

  const handlePointerUp = (event) => {
    const result = completePointerSession(pointerSessionRef.current, event, mode);
    clearPointer(event);
    if (!activeDepartment) return;
    if (result.outcome === "select") {
      onSelectVertex(result.vertexId);
    } else if (result.outcome === "append") {
      const point = clientToIntrinsicPoint(canvasGeometry(event));
      if (point) onAppendVertex(point);
    }
  };

  return (
    <>
      <div className="canvas-stage" ref={containerRef}>
        <canvas
          ref={canvasRef}
          tabIndex="0"
          aria-label={`${mode === "draw" ? "Draw" : "View"} floor plan. To edit points with the keyboard, use Boundary coordinates.`}
          className={`floor-canvas ${mode}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={clearPointer}
          onLostPointerCapture={clearPointer}
        />
      </div>
      <div className="zoom-controls" role="group" aria-label="Canvas zoom controls">
        <button type="button" className="button secondary icon-button" aria-label="Zoom in" onClick={() => zoomBy(-1)}>+</button>
        <output aria-label="Current zoom">{Math.round(view.zoom * 100)}%</output>
        <button type="button" className="button secondary icon-button" aria-label="Zoom out" onClick={() => zoomBy(1)}>−</button>
        <button type="button" className="button secondary" onClick={() => setView(INITIAL_VIEW)}>Reset view</button>
      </div>
    </>
  );
}
