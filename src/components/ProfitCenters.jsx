import { useState } from "react";
import { countOf } from "../mapping/text.js";

function DepartmentPicker({ unmapped, salesData, name, onNameChange, onCreate, onCancel }) {
  return (
    <div className="department-picker">
      <h3>Choose a profit centre</h3>
      {unmapped.length ? (
        <div className="department-options">
          {unmapped.map((option) => (
            <button type="button" className="department-option" key={option} onClick={() => onCreate(option)}>
              <span>{option}</span><strong>${(salesData?.[option] ?? 0).toLocaleString()}</strong>
            </button>
          ))}
        </div>
      ) : <p>{salesData ? "All workbook departments are mapped." : "Upload sales data or enter a name below."}</p>}
      <div className="manual-department">
        <label htmlFor="new-department">New profit centre name</label>
        <div>
          <input id="new-department" value={name} onChange={(event) => onNameChange(event.target.value)} />
          <button type="button" className="button primary" onClick={() => onCreate(name)} disabled={!name.trim()}>Add</button>
        </div>
      </div>
      <button type="button" className="button secondary" onClick={onCancel}>Cancel</button>
    </div>
  );
}

function MappingSession({ department, hasDraft, onFinish, onClear, onPause }) {
  return (
    <div className="mapping-session">
      <p><strong>Mapping {department.name}</strong><br />{countOf(department.vertices.length, "point")}; at least 3 needed.</p>
      <div className="button-row">
        <button type="button" className="button primary" onClick={onFinish}>Finish area</button>
        <button
          type="button"
          className="button secondary"
          disabled={!department.vertices.length || hasDraft}
          title={hasDraft ? "Insert or cancel the draft point before clearing." : undefined}
          onClick={onClear}
        >Clear points</button>
        <button type="button" className="button secondary" onClick={onPause}>Pause mapping</button>
      </div>
    </div>
  );
}

function DepartmentList({ departments, activeId, drawing, showSales, onEdit, onDelete }) {
  const [deleteId, setDeleteId] = useState(null);

  if (departments.length === 0) {
    return <div className="department-list"><p className="empty-state">No profit centres yet. Upload a floor plan, then add one.</p></div>;
  }

  return (
    <div className="department-list">
      {departments.map((department) => (
        <article className={`department-item${department.id === activeId ? " active" : ""}`} key={department.id}>
          <div>
            <h3>{department.name}</h3>
            <p>{countOf(department.vertices.length, "point")}{showSales && ` · $${department.sales.toLocaleString()}`}</p>
          </div>
          {deleteId === department.id ? (
            <div className="inline-delete">
              <span>Delete this centre?</span>
              <button type="button" className="button danger" onClick={() => { onDelete(department.id); setDeleteId(null); }}>Delete</button>
              <button type="button" className="button secondary" onClick={() => setDeleteId(null)}>Cancel</button>
            </div>
          ) : (
            <div className="item-actions">
              <button type="button" className="button secondary" onClick={() => onEdit(department.id)} disabled={drawing && department.id !== activeId}>Edit area</button>
              <button type="button" className="button danger-quiet" onClick={() => setDeleteId(department.id)} disabled={drawing}>Delete</button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

export default function ProfitCenters({
  departments,
  activeDepartment,
  hasDraft,
  availableDepartments,
  salesData,
  canAdd,
  drawing,
  pickerOpen,
  onOpenPicker,
  onClosePicker,
  onCreate,
  onFinish,
  onClear,
  onPause,
  onEdit,
  onDelete,
}) {
  const [newName, setNewName] = useState("");
  const unmapped = availableDepartments.filter(
    (name) => !departments.some((department) => department.name === name),
  );
  const create = (name) => {
    if (onCreate(name)) setNewName("");
  };

  return (
    <section className="mapping-section" aria-labelledby="mapping-title">
      <div className="section-heading-row">
        <h2 id="mapping-title">Profit centres</h2>
        <span className="count-badge">{departments.length}</span>
      </div>
      <button
        type="button"
        className="button primary full-width"
        disabled={!canAdd || drawing}
        onClick={onOpenPicker}
      >Add profit centre</button>

      {pickerOpen && (
        <DepartmentPicker
          unmapped={unmapped}
          salesData={salesData}
          name={newName}
          onNameChange={setNewName}
          onCreate={create}
          onCancel={onClosePicker}
        />
      )}

      {activeDepartment && drawing && (
        <MappingSession department={activeDepartment} hasDraft={hasDraft} onFinish={onFinish} onClear={onClear} onPause={onPause} />
      )}

      <DepartmentList departments={departments} activeId={activeDepartment?.id} drawing={drawing} showSales={Boolean(salesData)} onEdit={onEdit} onDelete={onDelete} />
    </section>
  );
}
