import type { CSSProperties } from "react";

interface Props {
  id: string;
  label: string;
  valueLabel: string;
  labelId?: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  style?: CSSProperties;
}

export default function SettingsSlider({ id, label, valueLabel, labelId, min, max, value, onChange, style }: Props) {
  return (
    <div className="setting-row slider-row" style={style}>
      <div className="row-header">
        <span>{label}</span>
        <span className="val-label" id={labelId}>{valueLabel}</span>
      </div>
      <input
        type="range"
        className="setting-slider"
        id={id}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
      />
    </div>
  );
}