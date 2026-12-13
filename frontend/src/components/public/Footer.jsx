export default function Footer({ settings }) {
  const fullName = settings?.full_name || 'Wahyu Dwi Laksana Putri';

  return (
    <footer className="border-t border-line py-8 dark:border-line-dark">
      <div className="layout-wrap flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="font-mono text-xs text-muted dark:text-muted-dark">
          &copy; {new Date().getFullYear()} {fullName}. Built with Laravel & React.
        </p>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="font-mono text-xs text-muted transition-colors hover:text-ink dark:text-muted-dark dark:hover:text-paper"
        >
          Back to Top &uarr;
        </button>
      </div>
    </footer>
  );
}
