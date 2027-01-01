import { legendGradient } from "../theme.js";

function Legend({ maxSales }) {
  return (
    <div className="legend" role="img" aria-label={`Performance legend from $0 to $${maxSales.toLocaleString()}`}>
      <div className="legend-scale" style={{ background: legendGradient }} />
      <div><span>$0</span><span>${Math.round(maxSales / 2).toLocaleString()}</span><span>${maxSales.toLocaleString()}</span></div>
    </div>
  );
}

export default function VisualizationControls({
  hasSales,
  maxSales,
  visible,
  onVisibleChange,
  blurRadius,
  onBlurRadiusChange,
  opacity,
  onOpacityChange,
}) {
  const slidersDisabled = !hasSales || !visible;
  return (
    <section className="visualization-section" aria-labelledby="visualization-title">
      <h2 id="visualization-title">Performance visualization</h2>
      <label className="check-field"><input type="checkbox" checked={visible} onChange={(event) => onVisibleChange(event.target.checked)} disabled={!hasSales || maxSales <= 0} /> Show heatmap</label>
      <label htmlFor="diffusion">Diffusion radius: {blurRadius}px</label>
      <input id="diffusion" type="range" min="5" max="100" value={blurRadius} onChange={(event) => onBlurRadiusChange(Number(event.target.value))} disabled={slidersDisabled} />
      <label htmlFor="intensity">Data intensity: {Math.round(opacity * 100)}%</label>
      <input id="intensity" type="range" min="10" max="100" value={opacity * 100} onChange={(event) => onOpacityChange(Number(event.target.value) / 100)} disabled={slidersDisabled} />
      {hasSales && maxSales > 0 && visible && <Legend maxSales={maxSales} />}
    </section>
  );
}
