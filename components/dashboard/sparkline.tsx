type SparklineProps = {
  data: Array<{ value: number }>;
};

export function Sparkline({ data }: SparklineProps) {
  const values = data.map((item) => item.value);
  const max = Math.max(1, ...values);
  const points = values.length
    ? values
        .map((value, index) => {
          const x = values.length === 1 ? 48 : (index / (values.length - 1)) * 96;
          const y = 28 - (value / max) * 24;
          return `${x},${y}`;
        })
        .join(" ")
    : "0,28 96,28";

  return (
    <svg width="96" height="32" viewBox="0 0 96 32" role="img" aria-label="Project usage sparkline">
      <polyline points={points} fill="none" stroke="hsl(var(--accent-cyan))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
