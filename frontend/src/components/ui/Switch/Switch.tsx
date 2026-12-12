import "./Switch.css";

type Props = {
  name: string;
  label: string;
  defaultChecked: boolean;
  disabled?: boolean;
};

export function Switch({ label, ...props }: Props) {
  return (
    <label className="sage-switch">
      <input
        type="checkbox"
        role="switch"
        {...props}
      />

      {label}
    </label>
  );
}