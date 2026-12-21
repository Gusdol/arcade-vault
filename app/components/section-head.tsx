type SectionHeadProps = {
  number: string;
  title: string;
  color: "cyan" | "magenta" | "yellow" | "green";
};

export function SectionHead({ number, title, color }: SectionHeadProps) {
  return (
    <div className="section-head">
      <div className={`kicker pixel neon-${color}`}>{`// ${number}`}</div>
      <h2 className="section-title font-bold">{title}</h2>
      <div className="section-rule" />
    </div>
  );
}
