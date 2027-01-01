import { TricksHub } from "@/components/tricks-hub";
import { pageMetadata } from "@/lib/seo";

const title = "Reasoning tricks for competitive exams";
const intro = "Simple methods for clocks, letter positions and coding questions, with practice for each.";

export const metadata = pageMetadata({ title, description: intro, path: "/tricks/reasoning" });

export default function Page() {
  return <TricksHub title={title} intro={intro} subject="REASONING" />;
}
