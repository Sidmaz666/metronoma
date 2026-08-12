interface Props {
  on: boolean;
  onClick: () => void;
  id?: string;
}

export default function Toggle({ on, onClick, id }: Props) {
  return <div className={`toggle${on ? " on" : ""}`} id={id} onClick={onClick} />;
}