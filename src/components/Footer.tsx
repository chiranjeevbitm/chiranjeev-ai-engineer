const LAST_UPDATED = "December 25, 2026";

export default function Footer() {
  return (
    <footer className="site-footer">
      <p>© {new Date().getFullYear()} Chiranjeev Kumar</p>
      <p>Last updated {LAST_UPDATED}</p>
    </footer>
  );
}
