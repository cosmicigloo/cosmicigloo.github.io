import type { Metadata } from "next";
import { AdminConsole } from "@/components/admin/admin-console";

export const metadata: Metadata = {
  title: "Owner console",
  description: "Private project manager for CosmicIgloo.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
};

export default function AdminPage() {
  return (
    <>
      <section className="border-b border-line bg-paper-2 pb-9 pt-10 sm:pb-11 sm:pt-14">
        <div className="site-container">
          <div className="max-w-2xl">
            <p className="kicker">Private</p>
            <h1 className="page-title mt-3">Owner console</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-2">
              Add, edit, hide, or reorder projects. Every change is saved to
              GitHub, and GitHub Pages puts it live a minute or two later. This
              page is for @cosmicigloo only.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 sm:py-12" aria-label="Project manager">
        <div className="site-container">
          <AdminConsole />
        </div>
      </section>
    </>
  );
}
