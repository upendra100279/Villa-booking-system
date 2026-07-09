import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-6 py-32 text-center">
      <p className="font-mono text-6xl text-brass-500">404</p>
      <h1 className="mt-4 font-display text-2xl text-ink-900">This page isn't on the ledger.</h1>
      <Link to="/" className="mt-6 inline-block text-brass-600 underline underline-offset-2">
        Back to the estate
      </Link>
    </div>
  );
}
