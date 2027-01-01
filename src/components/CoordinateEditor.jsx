import { useEffect, useId, useRef, useState } from "react";
import { validatePixelInput } from "../mapping/geometry.js";

function VertexRow({ vertex, index, departmentId, selected, dispatch, width, height, rowRef }) {
  const [x, setX] = useState(String(vertex.x));
  const [y, setY] = useState(String(vertex.y));
  const errorsId = useId();

  useEffect(() => {
    setX(String(vertex.x));
    setY(String(vertex.y));
  }, [vertex.x, vertex.y]);

  const xResult = validatePixelInput(x, width);
  const yResult = validatePixelInput(y, height);
  const commit = (event) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    if (xResult.valid && yResult.valid) {
      dispatch({
        type: "EDIT_VERTEX",
        departmentId,
        vertexId: vertex.id,
        x: xResult.value,
        y: yResult.value,
      });
    }
  };

  return (
    <li className={`coordinate-row${selected ? " is-selected" : ""}`} ref={rowRef} onBlur={commit}>
      <label className="vertex-radio-label">
        <input
          type="radio"
          name={`vertices-${departmentId}`}
          checked={selected}
          onChange={() => dispatch({ type: "SELECT_VERTEX", departmentId, vertexId: vertex.id })}
        />
        <span>Vertex {index + 1}: ({vertex.x}, {vertex.y})</span>
      </label>
      <div className="coordinate-fields">
        <label>
          <span>X</span>
          <input
            inputMode="numeric"
            value={x}
            aria-invalid={!xResult.valid}
            aria-describedby={!xResult.valid ? errorsId : undefined}
            onChange={(event) => setX(event.target.value)}
          />
        </label>
        <label>
          <span>Y</span>
          <input
            inputMode="numeric"
            value={y}
            aria-invalid={!yResult.valid}
            aria-describedby={!yResult.valid ? errorsId : undefined}
            onChange={(event) => setY(event.target.value)}
          />
        </label>
      </div>
      {(!xResult.valid || !yResult.valid) && (
        <p className="field-error" id={errorsId} role="alert">
          {!xResult.valid ? `X: ${xResult.error}` : `Y: ${yResult.error}`}
        </p>
      )}
    </li>
  );
}

function VertexList({ department, selectedId, dispatch, width, height, rowRefs }) {
  return (
    <fieldset className="coordinate-group">
      <legend className="sr-only">{department.name} boundary vertices</legend>
      <ol className="coordinate-list">
        {department.vertices.map((vertex, index) => (
          <VertexRow
            key={vertex.id}
            vertex={vertex}
            index={index}
            departmentId={department.id}
            selected={vertex.id === selectedId}
            dispatch={dispatch}
            width={width}
            height={height}
            rowRef={(node) => {
              if (node) rowRefs.current.set(vertex.id, node);
              else rowRefs.current.delete(vertex.id);
            }}
          />
        ))}
      </ol>
    </fieldset>
  );
}

function DeleteAnchorDecision({ helpId, onCancel, onConfirm }) {
  return (
    <div className="inline-decision" role="group" aria-label="Delete draft anchor">
      <p>This vertex anchors the unfinished insertion. Delete both the vertex and its draft?</p>
      <div className="button-row">
        <button type="button" className="button secondary" onClick={onCancel}>Cancel deletion</button>
        <button
          type="button"
          className="button danger"
          onClick={onConfirm}
        >Delete vertex and draft</button>
        <button
          type="button"
          className="button secondary"
          disabled
          aria-describedby={helpId}
        >Undo</button>
      </div>
    </div>
  );
}

function VertexToolbar({ department, selectedId, selectedIndex, transient, finishDecision, canUndo, helpId, dispatch, onInsert, onDelete }) {
  return (
    <div className="editor-toolbar" role="toolbar" aria-label={`${department.name} selected vertex actions`}>
      <button type="button" className="button secondary" disabled={selectedIndex < 0 || transient} onClick={onInsert}>Insert after</button>
      <button
        type="button"
        className="button secondary"
        disabled={selectedIndex <= 0 || finishDecision}
        onClick={() => dispatch({ type: "MOVE_VERTEX", departmentId: department.id, vertexId: selectedId, direction: -1 })}
      >Move up</button>
      <button
        type="button"
        className="button secondary"
        disabled={selectedIndex < 0 || selectedIndex >= department.vertices.length - 1 || finishDecision}
        onClick={() => dispatch({ type: "MOVE_VERTEX", departmentId: department.id, vertexId: selectedId, direction: 1 })}
      >Move down</button>
      <button type="button" className="button danger-quiet" disabled={selectedIndex < 0 || finishDecision} onClick={onDelete}>Delete</button>
      <button
        type="button"
        className="button secondary"
        disabled={!canUndo || transient}
        aria-describedby={transient ? helpId : undefined}
        onClick={() => dispatch({ type: "UNDO", departmentId: department.id })}
      >Undo</button>
    </div>
  );
}

function InsertionForm({ department, draft, width, height, xRef, onChange, onInsert, onCancel }) {
  const draftX = validatePixelInput(draft.x, width);
  const draftY = validatePixelInput(draft.y, height);
  const confirmInsert = () => {
    onChange({ touchedX: true, touchedY: true });
    if (!draftX.valid || !draftY.valid) return;
    onInsert({ x: draftX.value, y: draftY.value });
  };

  return (
    <div className="insertion-form" role="group" aria-label={`Insert after vertex ${department.vertices.findIndex((vertex) => vertex.id === draft.anchorId) + 1}`}>
      <h3>Insert after selected vertex</h3>
      <div className="coordinate-fields">
        <label>
          <span>X</span>
          <input
            ref={xRef}
            inputMode="numeric"
            value={draft.x}
            aria-invalid={draft.touchedX && !draftX.valid}
            onChange={(event) => onChange({ x: event.target.value })}
            onBlur={() => onChange({ touchedX: true })}
          />
        </label>
        <label>
          <span>Y</span>
          <input
            inputMode="numeric"
            value={draft.y}
            aria-invalid={draft.touchedY && !draftY.valid}
            onChange={(event) => onChange({ y: event.target.value })}
            onBlur={() => onChange({ touchedY: true })}
          />
        </label>
      </div>
      {((draft.touchedX && !draftX.valid) || (draft.touchedY && !draftY.valid)) && (
        <p className="field-error" role="alert">{!draftX.valid ? `X: ${draftX.error}` : `Y: ${draftY.error}`}</p>
      )}
      <div className="button-row">
        <button type="button" className="button primary" onClick={confirmInsert}>Confirm insertion</button>
        <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

function FinishDecision({ onReturn, onKeep, onDiscard, onDismiss }) {
  return (
    <div className="inline-decision" role="group" aria-label="Finish area with unfinished insertion">
      <p>An insertion draft is still open. Choose what happens to it before leaving mapping.</p>
      <div className="button-row">
        <button type="button" className="button secondary" onClick={onReturn}>Return to draft</button>
        <button type="button" className="button primary" onClick={onKeep}>Finish and keep draft</button>
        <button type="button" className="button danger-quiet" onClick={onDiscard}>Finish and discard draft</button>
        <button type="button" className="button secondary" onClick={onDismiss}>Dismiss</button>
      </div>
    </div>
  );
}

function EditorHeading({ width, height, warning }) {
  return (
    <div className="editor-heading">
      <div>
        <h2 id="coordinate-editor-title">Boundary coordinates</h2>
        <p>{width} × {height} intrinsic pixels</p>
      </div>
      {warning && <p className="geometry-warning" role="status">{warning}</p>}
    </div>
  );
}

function EmptyEditor() {
  return (
    <section className="coordinate-editor empty-editor" aria-labelledby="coordinate-editor-title">
      <h2 id="coordinate-editor-title">Boundary coordinates</h2>
      <p>Select or create a profit center to edit its whole-pixel boundary.</p>
    </section>
  );
}

// The pending "delete the draft's anchor" question. It is dropped when the department or finish prompt changes.
function useDeleteConfirm(departmentId, finishDecision) {
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    setDeleteConfirm(null);
  }, [departmentId, finishDecision]);

  const current = !finishDecision && deleteConfirm?.departmentId === departmentId ? deleteConfirm : null;
  return [current, setDeleteConfirm];
}

// Which vertex is selected and what is still unresolved for the active department.
function describeSelection(department, state) {
  const id = department?.id;
  const selectedId = state.selectedVertexByDepartment[id] ?? null;
  return {
    selectedId,
    selectedIndex: department?.vertices.findIndex((vertex) => vertex.id === selectedId) ?? -1,
    draft: state.draftsByDepartment[id] ?? null,
    history: state.historyByDepartment[id] ?? [],
  };
}

export default function CoordinateEditor({
  department,
  state,
  dispatch,
  imageWidth,
  imageHeight,
  revealVertexId,
  onFinish,
  finishDecision,
  setFinishDecision,
}) {
  const detailsRef = useRef(null);
  const rowRefs = useRef(new Map());
  const insertionXRef = useRef(null);
  const [currentDeleteConfirm, setDeleteConfirm] = useDeleteConfirm(department?.id, finishDecision);

  const { selectedId, selectedIndex, draft, history } = describeSelection(department, state);
  const draftAnchorId = draft?.anchorId;
  const transient = Boolean(draft || currentDeleteConfirm || finishDecision);

  useEffect(() => {
    if (!revealVertexId) return;
    if (detailsRef.current) detailsRef.current.open = true;
    rowRefs.current.get(revealVertexId)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [revealVertexId]);

  useEffect(() => {
    if (draftAnchorId) insertionXRef.current?.focus();
  }, [draftAnchorId]);

  if (!department) return <EmptyEditor />;

  const updateDraft = (patch) => dispatch({ type: "UPDATE_DRAFT", departmentId: department.id, patch });
  const beginInsert = () => {
    if (!selectedId) return;
    dispatch({ type: "START_INSERT", departmentId: department.id, anchorId: selectedId });
  };
  const insertVertex = (vertex) => dispatch({ type: "INSERT_VERTEX", departmentId: department.id, vertex });
  const deleteAnchorAndDraft = () => {
    dispatch({
      type: "DELETE_VERTEX_AND_DRAFT",
      departmentId: currentDeleteConfirm.departmentId,
      vertexId: currentDeleteConfirm.vertexId,
    });
    setDeleteConfirm(null);
  };
  const cancelDraft = () => dispatch({ type: "CANCEL_DRAFT", departmentId: department.id });
  const leaveMapping = (keepDraft) => {
    if (!keepDraft) cancelDraft();
    setFinishDecision(false);
    onFinish({ keepDraft });
  };
  const requestDelete = () => {
    if (draft?.anchorId === selectedId) {
      setDeleteConfirm({ departmentId: department.id, vertexId: selectedId });
    } else if (selectedId) {
      dispatch({ type: "DELETE_VERTEX", departmentId: department.id, vertexId: selectedId });
    }
  };

  const helpId = `undo-help-${department.id}`;

  return (
    <section className="coordinate-editor" aria-labelledby="coordinate-editor-title">
      <EditorHeading width={imageWidth} height={imageHeight} warning={state.warningByDepartment[department.id]} />

      <details ref={detailsRef}>
        <summary>{department.name}: {department.vertices.length} committed {department.vertices.length === 1 ? "vertex" : "vertices"}</summary>
        {department.vertices.length === 0 ? (
          <p className="editor-empty">Add points on the floor plan. Each committed point will appear here.</p>
        ) : (
          <VertexList department={department} selectedId={selectedId} dispatch={dispatch} width={imageWidth} height={imageHeight} rowRefs={rowRefs} />
        )}

        {currentDeleteConfirm ? (
          <DeleteAnchorDecision helpId={helpId} onCancel={() => setDeleteConfirm(null)} onConfirm={deleteAnchorAndDraft} />
        ) : (
          <VertexToolbar
            department={department}
            selectedId={selectedId}
            selectedIndex={selectedIndex}
            transient={transient}
            finishDecision={finishDecision}
            canUndo={history.length > 0}
            helpId={helpId}
            dispatch={dispatch}
            onInsert={beginInsert}
            onDelete={requestDelete}
          />
        )}
        {transient && <p className="toolbar-help" id={helpId}>Undo is available after you resolve the open draft or decision.</p>}

        {draft && !currentDeleteConfirm && (
          <InsertionForm
            department={department}
            draft={draft}
            width={imageWidth}
            height={imageHeight}
            xRef={insertionXRef}
            onChange={updateDraft}
            onInsert={insertVertex}
            onCancel={cancelDraft}
          />
        )}

        {finishDecision && (
          <FinishDecision
            onReturn={() => { setFinishDecision(false); insertionXRef.current?.focus(); }}
            onKeep={() => leaveMapping(true)}
            onDiscard={() => leaveMapping(false)}
            onDismiss={() => setFinishDecision(false)}
          />
        )}
      </details>
    </section>
  );
}
