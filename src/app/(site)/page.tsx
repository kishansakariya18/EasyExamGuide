import Link from "next/link";
import { AlertRow } from "@/components/alert-row";
import { PostList } from "@/components/post-list";
import { Practice } from "@/components/practice";
import { TrickList } from "@/components/trick-list";
import { getLatestAlerts, getLatestPosts, getTrick, getTricks } from "@/lib/content";
import { pageMetadata, SITE } from "@/lib/seo";

export const metadata = {
  ...pageMetadata({ title: SITE.name, description: SITE.description, path: "/" }),
  title: { absolute: `${SITE.name}: exam alerts, math and reasoning tricks` },
};

export default async function Home() {
  const [alerts, tricks, posts] = await Promise.all([getLatestAlerts(5), getTricks({ take: 4 }), getLatestPosts(4)]);
  const featured = tricks[0] ? await getTrick(tricks[0].slug) : null;
  const q = featured?.questions[0];

  return (
    <>
      <section className="bg-pen text-white">
        <div className="wrap grid items-center gap-10 py-10 md:grid-cols-2 md:py-16">
          <div>
            <h1 className="text-4xl font-extrabold md:text-5xl">Solve exam questions faster, and never miss a date</h1>
            <p className="mt-4 max-w-lg text-lg text-white/90">Math and reasoning tricks you can learn in minutes, plus the latest alerts for competitive exams.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/tricks" className="grid min-h-12 place-items-center rounded-lg bg-white px-6 font-bold text-pen hover:bg-omr-soft">Learn a trick</Link>
              <Link href="/exam-alerts" className="grid min-h-12 place-items-center rounded-lg border-2 border-white px-6 font-bold hover:bg-pen-deep">See exam alerts</Link>
            </div>
          </div>
          {featured && q && (
            <div className="rounded-lg bg-white p-5 text-ink sm:p-7">
              <p className="mb-3 text-muted">Try one: {featured.topic}</p>
              <Practice question={{ id: q.id, prompt: q.prompt, options: q.options, answerIndex: q.answerIndex, explanation: q.explanation }} />
              <Link href={`/tricks/${featured.slug}`} className="mt-3 inline-grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">Learn the trick behind it</Link>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="alerts" className="wrap pt-14">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="alerts" className="text-3xl font-extrabold">Latest exam alerts</h2>
          <Link href="/exam-alerts" className="grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">All alerts</Link>
        </div>
        {alerts.length ? <ul className="border-b border-line">{alerts.map((a) => <AlertRow key={a.slug} alert={a} />)}</ul> : <p className="text-muted">No alerts published yet.</p>}
      </section>

      <section aria-labelledby="tricks" className="wrap pt-14">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="tricks" className="text-3xl font-extrabold">New tricks</h2>
          <Link href="/tricks" className="grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">All tricks</Link>
        </div>
        <TrickList tricks={tricks} />
      </section>

      {posts.length > 0 && (
        <section aria-labelledby="posts" className="wrap pt-14">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6">
            <h2 id="posts" className="text-3xl font-extrabold">From the blog</h2>
            <Link href="/blog" className="grid min-h-11 place-items-center font-semibold text-pen underline underline-offset-4">All articles</Link>
          </div>
          <PostList posts={posts} />
        </section>
      )}
    </>
  );
}
