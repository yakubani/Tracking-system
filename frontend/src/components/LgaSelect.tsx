import { NIGERIAN_LGAS_BY_STATE } from '../lib/nigeriaLgas';

interface LgaSelectProps {
  state: string;
  value: string;
  onChange: (value: string) => void;
}

export function LgaSelect({ state, value, onChange }: LgaSelectProps) {
  const lgas = NIGERIAN_LGAS_BY_STATE[state] ?? [];

  return (
    <select
      required
      disabled={!state}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{state ? 'Choose a local government area' : 'Choose a state first'}</option>
      {lgas.map((lga) => (
        <option key={lga} value={lga}>
          {lga}
        </option>
      ))}
    </select>
  );
}
