const ROWS = [
  ['Visitas', '1.204'],
  ['Altas', '86'],
  ['Bajas', '4'],
];

export const StatsTable = () => (
  <table id="stats-table">
    <thead>
      <tr>
        <th>Métrica</th>
        <th>Valor</th>
      </tr>
    </thead>
    <tbody>
      {ROWS.map(([metric, value]) => (
        <tr key={metric}>
          <td>{metric}</td>
          <td>{value}</td>
        </tr>
      ))}
    </tbody>
  </table>
);
