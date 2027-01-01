import { useReducer, useRef, useState } from "react";
import CoordinateEditor from "./components/CoordinateEditor.jsx";
import FloorPlanCanvas from "./components/FloorPlanCanvas.jsx";
import ProfitCenters from "./components/ProfitCenters.jsx";
import VisualizationControls from "./components/VisualizationControls.jsx";
import logo from "../brand-identity/logo/pharmiq-logo-full.svg";
import {
  createEditorState,
  createStableId,
  editorReducer,
  getActiveDepartment,
} from "./mapping/editor-state.js";
import { decodeImage, parseSalesWorkbook, readFile } from "./mapping/files.js";
import { countOf } from "./mapping/text.js";

const IMAGE_TYPES = new Set(["image/png", "image/jpeg"]);

export default function PharmIQHeatMap() {
  const [editorState, dispatch] = useReducer(editorReducer, undefined, createEditorState);
  const [floorPlan, setFloorPlan] = useState(null);
  const [salesData, setSalesData] = useState(null);
  const [availableDepartments, setAvailableDepartments] = useState([]);
  const [mode, setMode] = useState("view");
  const [showDepartmentPicker, setShowDepartmentPicker] = useState(false);
  const [heatmapVisible, setHeatmapVisible] = useState(true);
  const [blurRadius, setBlurRadius] = useState(10);
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.85);
  const [maxSales, setMaxSales] = useState(0);
  const [status, setStatus] = useState({ tone: "info", message: "Upload a floor plan to begin." });
  const [revealVertexId, setRevealVertexId] = useState(null);
  const [selectionAnnouncement, setSelectionAnnouncement] = useState("");
  const [finishDecision, setFinishDecision] = useState(false);

  const imageRequestRef = useRef(0);
  const workbookRequestRef = useRef(0);

  const departments = editorState.departments;
  const activeDepartment = getActiveDepartment(editorState);
  const selectedVertexId = activeDepartment
    ? editorState.selectedVertexByDepartment[activeDepartment.id]
    : null;
  const hasDraft = Boolean(activeDepartment && editorState.draftsByDepartment[activeDepartment.id]);

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const request = ++imageRequestRef.current;
    workbookRequestRef.current += 1;
    if (!IMAGE_TYPES.has(file.type)) {
      setStatus({ tone: "error", message: "Choose a PNG or JPEG floor plan. The current plan was kept." });
      return;
    }
    setStatus({ tone: "info", message: `Reading ${file.name}…` });
    try {
      const src = await readFile(file, "readAsDataURL");
      const image = await decodeImage(src);
      if (request !== imageRequestRef.current) return;
      const width = image.naturalWidth || image.width;
      const height = image.naturalHeight || image.height;
      setFloorPlan({ id: request, image, src, width, height });
      setSalesData(null);
      setAvailableDepartments([]);
      setMaxSales(0);
      dispatch({ type: "RESET" });
      setMode("view");
      setShowDepartmentPicker(false);
      setFinishDecision(false);
      setStatus({ tone: "success", message: `Floor plan ready: ${width} × ${height} pixels.${floorPlan ? " Previous mapping was cleared." : ""}` });
    } catch (error) {
      if (request !== imageRequestRef.current) return;
      setStatus({ tone: "error", message: `${error.message} The current plan was kept.` });
    }
  };

  const handleWorkbookUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const request = ++workbookRequestRef.current;
    if (!/\.(xlsx|xls)$/i.test(file.name)) {
      setStatus({ tone: "error", message: "Choose an XLSX or XLS workbook. Existing sales data was kept." });
      return;
    }
    setStatus({ tone: "info", message: `Reading ${file.name}…` });
    try {
      const salesByName = parseSalesWorkbook(await readFile(file, "readAsArrayBuffer"));
      if (request !== workbookRequestRef.current) return;
      setSalesData(salesByName);
      setAvailableDepartments(Object.keys(salesByName).sort());
      setMaxSales(Math.max(0, ...Object.values(salesByName)));
      dispatch({ type: "UPDATE_SALES", salesByName });
      setStatus({ tone: "success", message: `Sales data ready for ${countOf(Object.keys(salesByName).length, "department")}.` });
    } catch (error) {
      if (request !== workbookRequestRef.current) return;
      setStatus({ tone: "error", message: `${error.message} Existing sales data was kept.` });
    }
  };

  const createDepartment = (name) => {
    const trimmed = name.trim();
    if (!trimmed || departments.some((department) => department.name === trimmed)) {
      setStatus({ tone: "error", message: "Enter a unique profit centre name." });
      return false;
    }
    const id = createStableId("department");
    dispatch({
      type: "ADD_DEPARTMENT",
      department: { id, name: trimmed, sales: salesData?.[trimmed] ?? 0, vertices: [] },
    });
    setMode("draw");
    setShowDepartmentPicker(false);
    setStatus({ tone: "info", message: `Mapping ${trimmed}. Add at least three points.` });
    return true;
  };

  const beginEditDepartment = (departmentId) => {
    dispatch({ type: "SET_ACTIVE_DEPARTMENT", departmentId });
    setMode("draw");
    setShowDepartmentPicker(false);
    setFinishDecision(false);
  };

  const completeFinish = () => {
    setMode("view");
    setFinishDecision(false);
    setStatus({ tone: "success", message: `${activeDepartment.name} area finished with ${countOf(activeDepartment.vertices.length, "point")}.` });
  };

  const requestFinish = () => {
    if (!activeDepartment || activeDepartment.vertices.length < 3) {
      setStatus({ tone: "error", message: "Add at least three points before finishing this area." });
      return;
    }
    if (hasDraft) {
      setFinishDecision(true);
      return;
    }
    completeFinish();
  };

  const selectVertex = (vertexId) => {
    dispatch({ type: "SELECT_VERTEX", departmentId: activeDepartment.id, vertexId });
    const vertexIndex = activeDepartment.vertices.findIndex((vertex) => vertex.id === vertexId);
    setRevealVertexId(null);
    requestAnimationFrame(() => setRevealVertexId(vertexId));
    setSelectionAnnouncement(`Selected point ${vertexIndex + 1} in ${activeDepartment.name}.`);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-lockup">
          <img src={logo} alt="PharmIQ" />
          <h1>Store Floor Heatmap</h1>
        </div>
        <span className="brand-line">Infrastructure for Choice</span>
      </header>

      <main className="workspace">
        <aside className="control-panel" aria-label="Heatmap controls">
          <section className="setup-intro">
            <h2>Map pharmacy performance</h2>
            <p>Add your floor plan and sales workbook, then outline each profit centre on the plan or type its coordinates. Your files stay in this browser, and reloading the page clears your work.</p>
          </section>

          <div className={`status-message ${status.tone}`} role="status" aria-live="polite">{status.message}</div>

          <section className="input-section" aria-labelledby="inputs-title">
            <h2 id="inputs-title">Your files</h2>
            <label className="file-field" htmlFor="imageUpload">
              <span>Floor plan (PNG or JPEG)</span>
              <input id="imageUpload" type="file" accept="image/png,image/jpeg" onChange={handleImageUpload} />
            </label>
            <label className="file-field" htmlFor="excelUpload">
              <span>Sales data (XLSX or XLS)</span>
              {/* Remounted per floor plan: a new plan drops the sales data, so the old file name must go too. */}
              <input key={floorPlan?.id ?? 0} id="excelUpload" type="file" accept=".xlsx,.xls" onChange={handleWorkbookUpload} disabled={!floorPlan} />
              <small>First worksheet: a header row, then department names in column A and sales in column C.</small>
            </label>
          </section>

          <ProfitCenters
            departments={departments}
            activeDepartment={activeDepartment}
            hasDraft={hasDraft}
            availableDepartments={availableDepartments}
            salesData={salesData}
            canAdd={Boolean(floorPlan)}
            drawing={mode === "draw"}
            pickerOpen={showDepartmentPicker}
            onOpenPicker={() => setShowDepartmentPicker(true)}
            onClosePicker={() => setShowDepartmentPicker(false)}
            onCreate={createDepartment}
            onFinish={requestFinish}
            onClear={() => dispatch({ type: "CLEAR_VERTICES", departmentId: activeDepartment.id })}
            onPause={() => setMode("view")}
            onEdit={beginEditDepartment}
            onDelete={(departmentId) => dispatch({ type: "DELETE_DEPARTMENT", departmentId })}
          />

          <CoordinateEditor
            department={activeDepartment}
            state={editorState}
            dispatch={dispatch}
            imageWidth={floorPlan?.width ?? 0}
            imageHeight={floorPlan?.height ?? 0}
            revealVertexId={revealVertexId}
            onFinish={completeFinish}
            finishDecision={finishDecision}
            setFinishDecision={setFinishDecision}
          />

          <VisualizationControls
            hasSales={Boolean(salesData)}
            maxSales={maxSales}
            visible={heatmapVisible}
            onVisibleChange={setHeatmapVisible}
            blurRadius={blurRadius}
            onBlurRadiusChange={setBlurRadius}
            opacity={heatmapOpacity}
            onOpacityChange={setHeatmapOpacity}
          />
        </aside>

        <section className="canvas-region" aria-label="Floor plan mapping canvas">
          {floorPlan ? (
            <FloorPlanCanvas
              key={floorPlan.id}
              floorPlan={floorPlan}
              departments={departments}
              activeDepartment={activeDepartment}
              selectedVertexId={selectedVertexId}
              mode={mode}
              showSales={Boolean(salesData)}
              maxSales={maxSales}
              heatmapVisible={heatmapVisible}
              blurRadius={blurRadius}
              heatmapOpacity={heatmapOpacity}
              onSelectVertex={selectVertex}
              onAppendVertex={(vertex) => dispatch({ type: "APPEND_VERTEX", departmentId: activeDepartment.id, vertex })}
            />
          ) : (
            <div className="canvas-empty">
              <h2>Floor plan workspace</h2>
              <p>Upload a PNG or JPEG floor plan to begin mapping profit centres.</p>
            </div>
          )}
        </section>
      </main>
      <div className="sr-only" aria-live="polite">{selectionAnnouncement}</div>
    </div>
  );
}
