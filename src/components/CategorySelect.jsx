export const categories = [
  { id: 17, name: 'Природничі науки' },
  { id: 18, name: "Комп'ютери" },
  { id: 19, name: 'Математика' }
];

export default function CategorySelect({ value, onChange, disabled }) {
  return (
    <p>
      <label htmlFor="warmup-category">Категорія: </label>
      <select
        id="warmup-category"
        value={value}
        disabled={disabled}
        onChange={e => onChange(Number(e.target.value))}
      >
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
    </p>
  );
}
