import type { LucideIcon } from "lucide-react";

export interface DialOption {
  value: string;
  label: string;
  icon?: LucideIcon;
}

interface Props {
  options: DialOption[];
  active: string;
  onSelect: (value: string) => void;
  id?: string;
  dataAttr?: string;
}

export default function DialOptions({ options, active, onSelect, id, dataAttr }: Props) {
  return (
    <div className="dial-options" id={id}>
      {options.map((opt) => {
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            className={`dial-btn${active === opt.value ? " active" : ""}`}
            {...(dataAttr ? { [dataAttr]: opt.value } : {})}
            onClick={() => onSelect(opt.value)}
          >
            {Icon && <Icon size={14} aria-hidden />}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}