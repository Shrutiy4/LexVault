const SectionHeader = ({ title, description, action, className = '' }) => (
  <div className={`flex items-start sm:items-center justify-between gap-4 flex-col sm:flex-row animate-slide-up ${className}`}>
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      {description && <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export default SectionHeader;
