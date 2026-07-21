import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="not-found section-shell">
      <p className="eyebrow">Drawer not recovered</p>
      <h1>Nothing was filed here.</h1>
      <p>This archive keeps its gaps visible. Try one of the 17 recovered drawers instead.</p>
      <Link className="button" href="/">Return to the archive</Link>
    </section>
  );
}
