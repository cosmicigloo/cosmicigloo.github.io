import Link from "next/link";
import { ArrowRightIcon, HomeIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="flex min-h-[62vh] items-center py-16 sm:py-20">
      <div className="site-container">
        <div className="mx-auto max-w-md text-center">
          <span className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-semibold text-fjord">
            404
          </span>
          <h1 className="page-title mt-4">Page not found.</h1>
          <p className="mt-4 text-base leading-relaxed text-ink-2">
            The link may be out of date, or the page may have moved. Here are a
            couple of places to go instead.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="btn-primary">
              <HomeIcon className="h-4 w-4" />
              Back to home
            </Link>
            <Link href="/projects/" className="btn-secondary">
              Browse projects
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
