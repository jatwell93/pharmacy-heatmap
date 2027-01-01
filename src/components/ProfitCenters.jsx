import { useState } from "react";

function DepartmentPicker({ unmapped, salesData, name, onNameChange, onCreate, onCancel }) {
  return (
    <div className="department-picker">
      <h3>Choose a profit center</h3>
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
        <label htmlFor="new-department">New profit center name</label>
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
      <p><strong>Mapping {department.name}</strong><br />{department.vertices.length} committed vertices; at least 3 required.</p>
      <div className="button-row">
        <button type="button" className="button primary" onClick={onFinish}>Finish Area</button>
        <button
          type="button"
          className="button secondary"
          disabled={!department.vertices.length || hasDraft}
          title={hasDraft ? "Resolve the insertion draft before clearing points." : undefined}
          onClick={onClear}
        >Clear Points</button>
        <button type="button" className="button secondary" onClick={onPause}>Pause mapping</button>
      </div>
    </div>
  );
}

function DepartmentList({ departments, activeId, drawing, onEdit, onDelete }) {
  const [deleteId, setDeleteId] = useState(null);

  if (departments.length === 0) {
    return <div className="department-list"><p className="empty-state">No profit centers mapped yet.</p></div>;
  }

  return (
    <div className="department-list">
      {departments.map((department) => (
        <article className={`department-item${department.id === activeId ? " active" : ""}`} key={department.id}>
          <div>
            <h3>{department.name}</h3>
            <p>{department.vertices.length} vertices · ${department.sales.toLocaleString()}</p>
          </div>
          {deleteId === department.id ? (
            <div className="inline-delete">
              <span>Delete this center?</span>
              <button type="button" className="button danger" onClick={() => { onDelete(department.id); setDeleteId(null); }}>Delete</button>
              <button type="button" className="button secondary" onClick={() => setDeleteId(null)}>Cancel</button>
            </div>
          ) : (
            <div className="item-actions">
              <button type="button" className="button secondary" onClick={() => onEdit(department.id)} disabled={drawing && department.id !== activeId}>Edit Area</button>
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
        <h2 id="mapping-title">Profit centers</h2>
        <span className="count-badge">{departments.length}</span>
      </div>
      <button
        type="button"
        className="button primary full-width"
        disabled={!canAdd || drawing}
        onClick={onOpenPicker}
      >Add profit center</button>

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

      <DepartmentList departments={departments} activeId={activeDepartment?.id} drawing={drawing} onEdit={onEdit} onDelete={onDelete} />
    </section>
  );
}
