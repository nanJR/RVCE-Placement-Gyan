import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-4">
      <div className="text-center">
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-1 text-3xl font-bold">This page isn&apos;t <span className="hl">here</span></h1>
        <p className="mt-2 text-muted">The post may have been removed, or the link is wrong.</p>
        <Link href="/" className="mt-5 inline-block font-semibold underline decoration-2 underline-offset-4">Back to Gyan</Link>
      </div>
    </main>
  );
}
