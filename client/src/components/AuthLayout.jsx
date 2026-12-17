export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth">
      <div className="card auth__card">
        <p className="auth__brand">AppTrack</p>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
