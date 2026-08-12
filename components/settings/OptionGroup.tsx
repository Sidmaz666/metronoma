interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  active: string;
  onSelect: (value: string) => void;
  showCheck?: boolean;
  dataAttr?: string;
}

export default function OptionGroup({ options, active, onSelect, showCheck, dataAttr }: Props) {
  return (
    <div className="opt-group">
      {options.map((opt) => (
        <button
          key={opt.value}
          className={`opt-btn${active === opt.value ? " active" : ""}`}
          {...(dataAttr ? { [dataAttr]: opt.value } : {})}
          onClick={() => onSelect(opt.value)}
        >
          {opt.label}
          {showCheck && <span>✓</span>}
        </button>
      ))}
    </div>
  );
}