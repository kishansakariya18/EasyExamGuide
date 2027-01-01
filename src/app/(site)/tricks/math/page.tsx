import { TricksHub } from "@/components/tricks-hub";
import { pageMetadata } from "@/lib/seo";

const title = "Math tricks for competitive exams";
const intro = "Faster ways to handle percentages, squares and multiplication, with practice questions for each.";

export const metadata = pageMetadata({ title, description: intro, path: "/tricks/math" });

export default function Page() {
  return <TricksHub title={title} intro={intro} subject="MATH" />;
}
