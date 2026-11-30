export default function Logo({ claro = false }) {
  return (
    <div className={`logo ${claro ? 'logo-claro' : ''}`}>
      <span className="logo-icono">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="13" r="8" />
          <path d="M12 9v4l2.5 2.5M9 2h6" />
        </svg>
      </span>
      <span>
        <strong>SISTEMA CARRERAS</strong>
        <small>cronometraje</small>
      </span>
    </div>
  );
}
