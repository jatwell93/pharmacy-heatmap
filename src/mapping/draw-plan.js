// Canvas drawing for the floor plan. No React here.
import * as d3 from "d3";
import { canvasColors, canvasFont, HEAT_EXPONENT, heatColor } from "../theme.js";

function centreOf(vertices) {
  const sum = vertices.reduce((total, vertex) => ({ x: total.x + vertex.x, y: total.y + vertex.y }), { x: 0, y: 0 });
  return { x: sum.x / vertices.length, y: sum.y / vertices.length };
}

function tracePolygon(context, vertices) {
  context.beginPath();
  context.moveTo(vertices[0].x, vertices[0].y);
  vertices.slice(1).forEach((vertex) => context.lineTo(vertex.x, vertex.y));
  context.closePath();
}

function createCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// White shapes whose opacity is the sales intensity of each department.
function paintIntensity(context, departments, maxSales) {
  for (const department of departments) {
    if (department.vertices.length < 3) continue;
    const centre = centreOf(department.vertices);
    const radius = Math.max(
      ...department.vertices.map((vertex) => Math.hypot(vertex.x - centre.x, vertex.y - centre.y)),
    ) * 1.2;
    let intensity = department.sales / maxSales;
    if (!Number.isFinite(intensity)) intensity = 0.5;
    intensity = Math.max(Math.pow(intensity, HEAT_EXPONENT), 0.3);
    const gradient = context.createRadialGradient(centre.x, centre.y, 0, centre.x, centre.y, radius);
    gradient.addColorStop(0, `rgba(255, 255, 255, ${intensity})`);
    gradient.addColorStop(0.7, `rgba(255, 255, 255, ${intensity * 0.8})`);
    gradient.addColorStop(1, `rgba(255, 255, 255, ${intensity * 0.3})`);
    tracePolygon(context, department.vertices);
    context.fillStyle = gradient;
    context.fill();
  }
}

export function renderHeatmap({ width, height, departments, maxSales, blurRadius, opacity }) {
  // A new canvas each time, so the caller can tell that the heatmap changed.
  const heatmap = createCanvas(width, height);
  const context = heatmap.getContext("2d");
  context.clearRect(0, 0, width, height);
  paintIntensity(context, departments, maxSales);

  const temporaryContext = createCanvas(width, height).getContext("2d");
  // The filter applies to what is drawn, so it belongs on the destination.
  temporaryContext.filter = `blur(${blurRadius * 1.5}px)`;
  temporaryContext.drawImage(heatmap, 0, 0);
  context.clearRect(0, 0, width, height);

  const blurred = temporaryContext.getImageData(0, 0, width, height);
  const output = context.createImageData(width, height);
  for (let index = 0; index < blurred.data.length; index += 4) {
    const alpha = blurred.data[index + 3] / 255;
    if (!alpha) continue;
    const color = d3.rgb(heatColor(alpha));
    output.data[index] = color.r;
    output.data[index + 1] = color.g;
    output.data[index + 2] = color.b;
    output.data[index + 3] = Math.min(255, alpha * 255 * opacity * 1.5);
  }
  context.putImageData(output, 0, 0);
  return heatmap;
}

function writeLabel(context, text, x, y) {
  context.strokeText(text, x, y);
  context.fillText(text, x, y);
}

// `unit` is one screen pixel in image pixels.
function drawDepartment(context, department, { active, showSales, unit }) {
  if (department.vertices.length < 3) return;
  tracePolygon(context, department.vertices);
  context.strokeStyle = active ? canvasColors.teal : canvasColors.boundary;
  context.lineWidth = (active ? 2 : 1) * unit;
  context.stroke();
  const centre = centreOf(department.vertices);
  context.textAlign = "center";
  context.font = `600 ${13 * unit}px ${canvasFont}`;
  context.lineWidth = 3 * unit;
  context.strokeStyle = canvasColors.halo;
  context.fillStyle = canvasColors.ink;
  writeLabel(context, department.name, centre.x, centre.y);
  if (showSales) writeLabel(context, `$${department.sales.toLocaleString()}`, centre.x, centre.y + 16 * unit);
}

function drawVertex(context, vertex, number, selected, unit) {
  context.beginPath();
  if (selected) {
    const size = 7 * unit;
    context.rect(vertex.x - size, vertex.y - size, size * 2, size * 2);
  } else {
    context.arc(vertex.x, vertex.y, 5 * unit, 0, Math.PI * 2);
  }
  context.fillStyle = selected ? canvasColors.teal : canvasColors.surface;
  context.fill();
  context.lineWidth = 2 * unit;
  context.strokeStyle = selected ? canvasColors.surface : canvasColors.teal;
  context.stroke();
  context.fillStyle = canvasColors.ink;
  context.font = `700 ${12 * unit}px ${canvasFont}`;
  context.textAlign = "center";
  context.lineWidth = 3 * unit;
  context.strokeStyle = canvasColors.halo;
  writeLabel(context, String(number), vertex.x, vertex.y - 10 * unit);
}

export function drawPlan(context, scene) {
  const { floorPlan, heatmap, heatmapOpacity, departments, activeDepartment, selectedVertexId, showSales, pan, zoom, unit } = scene;
  context.clearRect(0, 0, floorPlan.width, floorPlan.height);
  context.save();
  context.translate(pan.x, pan.y);
  context.scale(zoom, zoom);
  context.drawImage(floorPlan.image, 0, 0, floorPlan.width, floorPlan.height);
  if (heatmap) {
    context.globalAlpha = heatmapOpacity;
    context.drawImage(heatmap, 0, 0);
    context.globalAlpha = 1;
  }
  for (const department of departments) {
    drawDepartment(context, department, { active: department.id === activeDepartment?.id, showSales, unit });
  }
  activeDepartment?.vertices.forEach((vertex, index) => {
    drawVertex(context, vertex, index + 1, vertex.id === selectedVertexId, unit);
  });
  context.restore();
}
