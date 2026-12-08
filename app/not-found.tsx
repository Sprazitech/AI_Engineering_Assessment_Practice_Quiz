import Link from "next/link";

export default function NotFound() {
  return (
    <main className="max-w-xl mx-auto px-6 py-24 text-center">
      <h1 className="text-2xl font-bold mb-2">Track not found</h1>
      <p className="text-gray-600 mb-6">That quiz track does not exist.</p>
      <Link
        href="/"
        className="inline-block px-4 py-2 bg-black text-white rounded"
      >
        Back to tracks
      </Link>
    </main>
  );
}