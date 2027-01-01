import { TricksHub } from "@/components/tricks-hub";
import { pageMetadata } from "@/lib/seo";

const title = "Math and reasoning tricks";
const intro = "Short methods for competitive exams, each explained step by step with questions to practise on.";

export const metadata = pageMetadata({ title, description: intro, path: "/tricks" });

export default function Page() {
  return <TricksHub title={title} intro={intro} />;
}
