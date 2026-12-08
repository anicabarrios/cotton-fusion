import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-start gap-6 py-24">
      <p className="eyebrow">404</p>
      <h1 className="text-5xl">
        This page has <em className="text-forest">gone missing.</em>
      </h1>
      <Link href="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
