export default function Chips({ options, selected, onToggle }) {
  return (
    <div className="chips">
      {options.map((opt) => (
        <span
          key={opt}
          className={'chip' + (selected.includes(opt) ? ' on' : '')}
          onClick={() => onToggle(opt)}
        >
          {opt}
        </span>
      ))}
    </div>
  );
}
