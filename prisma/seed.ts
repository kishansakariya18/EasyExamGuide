import "dotenv/config";
import type { Prisma } from "../src/generated/prisma/client";
import { db } from "../src/lib/db";

// Sample content for development. Review every trick before you publish it for students.
type Q = [prompt: string, options: string[], answerIndex: number, explanation: string];
type T = { slug: string; title: string; summary: string; subject: "MATH" | "REASONING"; topic: string; steps: [string, string][]; questions: Q[] };

const tricks: T[] = [
  {
    slug: "ejoty-letter-positions", subject: "REASONING", topic: "Letter positions",
    title: "Find any letter's position with EJOTY",
    summary: "Remember one word and you can count to any letter of the alphabet in a step or two.",
    steps: [
      ["Learn the five anchors", "E, J, O, T and Y sit at positions 5, 10, 15, 20 and 25."],
      ["Count from the nearest anchor", "R is two before T, so it is $20 - 2 = 18$."],
      ["Use 27 for opposite letters", "A letter and its opposite always add up to 27. D is 4, so its opposite is $27 - 4 = 23$, which is W."],
    ],
    questions: [
      ["What is the position of R in the alphabet?", ["16", "17", "18", "19"], 2, "T is 20, and R is two letters before it, so R is 18."],
      ["Which letter is at position 13?", ["L", "M", "N", "K"], 1, "J is 10, and three letters after it is M."],
      ["Which letter is opposite G?", ["S", "U", "R", "T"], 3, "G is 7, and 27 - 7 = 20, which is T."],
    ],
  },
  {
    slug: "clock-angle-formula", subject: "REASONING", topic: "Clocks",
    title: "Find the angle between clock hands in one line",
    summary: "One short formula gives the angle at any time, with no drawing needed.",
    steps: [
      ["Know the formula", "For $H$ hours and $M$ minutes:\n\n$$\n\\text{angle} = |30H - 5.5M|\n$$"],
      ["Put in the time", "At 3:40, the angle is $|30 \\times 3 - 5.5 \\times 40| = |90 - 220| = 130$ degrees."],
      ["Check the size", "If the answer is more than 180, subtract it from 360 to get the smaller angle."],
    ],
    questions: [
      ["What is the angle between the hands at 4:20?", ["0°", "10°", "20°", "30°"], 1, "30 × 4 = 120 and 5.5 × 20 = 110. The difference is 10."],
      ["What is the angle between the hands at 2:30?", ["90°", "120°", "105°", "115°"], 2, "30 × 2 = 60 and 5.5 × 30 = 165. The difference is 105."],
      ["What is the smaller angle at 9:00?", ["90°", "270°", "180°", "120°"], 0, "30 × 9 = 270, which is more than 180, so 360 - 270 = 90."],
    ],
  },
  {
    slug: "multiply-two-digits-by-11", subject: "MATH", topic: "Multiplication",
    title: "Multiply any two-digit number by 11",
    summary: "Add the two digits and place the sum in the middle.",
    steps: [
      ["Split the digits", "For $43 \\times 11$, write 4 and 3 with a gap between them: 4 _ 3."],
      ["Put the sum in the gap", "$4 + 3 = 7$, so the answer is 473."],
      ["Carry when the sum is 10 or more", "For $78 \\times 11$, $7 + 8 = 15$. Keep the 5 and carry the 1 to get 858."],
    ],
    questions: [
      ["52 × 11 = ?", ["562", "572", "527", "582"], 1, "5 + 2 = 7, placed between 5 and 2, gives 572."],
      ["67 × 11 = ?", ["737", "6137", "727", "747"], 0, "6 + 7 = 13. Keep 3 and carry 1: 737."],
      ["94 × 11 = ?", ["934", "1024", "1034", "9134"], 2, "9 + 4 = 13. Keep 3 and carry 1: 1034."],
    ],
  },
  {
    slug: "square-numbers-ending-in-5", subject: "MATH", topic: "Squares",
    title: "Square any number ending in 5",
    summary: "Multiply the first part by the next number, then write 25 at the end.",
    steps: [
      ["Take the part before the 5", "For $65^2$, that is 6."],
      ["Multiply it by the next number", "$6 \\times 7 = 42$."],
      ["Write 25 at the end", "$65^2 = 4225$."],
      ["Why it works", "$(10a + 5)^2 = 100a(a + 1) + 25$, where $a$ is the part before the 5."],
    ],
    questions: [
      ["85² = ?", ["7225", "6425", "7025", "8125"], 0, "8 × 9 = 72, then 25 gives 7225."],
      ["35² = ?", ["925", "1025", "1225", "1525"], 2, "3 × 4 = 12, then 25 gives 1225."],
      ["115² = ?", ["12225", "13225", "13025", "11525"], 1, "11 × 12 = 132, then 25 gives 13225."],
    ],
  },
  {
    slug: "swap-the-percentage", subject: "MATH", topic: "Percentage",
    title: "Swap the percentage to solve it in your head",
    summary: "x% of y is the same as y% of x, so always work out the easier one.",
    steps: [
      ["Spot the awkward side", "48% of 25 looks slow because 48% is hard to take."],
      ["Swap the two numbers", "$48\\%$ of $25$ equals $25\\%$ of $48$."],
      ["Use the fraction you know", "25% is a quarter, so the answer is $48 \\div 4 = 12$."],
      ["Why it works", "$$\n\\frac{x}{100} \\times y = \\frac{y}{100} \\times x\n$$"],
    ],
    questions: [
      ["What is 16% of 75?", ["10", "12", "14", "16"], 1, "Swap it: 75% of 16 is three quarters of 16, which is 12."],
      ["What is 36% of 50?", ["15", "16", "18", "20"], 2, "Swap it: 50% of 36 is half of 36, which is 18."],
      ["What is 88% of 12.5?", ["11", "12", "10.5", "9"], 0, "Swap it: 12.5% is one eighth, and 88 ÷ 8 = 11."],
    ],
  },
];

async function main() {
  const author = await db.user.upsert({
    where: { email: "editor@example.com" }, update: {},
    create: { id: "seed-editor", name: "Easy Exam Guide", email: "editor@example.com" },
  });
  const ssc = await db.category.upsert({
    where: { slug: "ssc" }, update: {},
    create: { slug: "ssc", name: "SSC", description: "Staff Selection Commission exams" },
  });

  const now = Date.now();
  for (const [i, t] of tricks.entries()) {
    const { steps, questions, ...rest } = t;
    await db.trick.upsert({
      where: { locale_slug: { locale: "EN", slug: t.slug } }, update: {},
      create: {
        ...rest, steps: steps.map(([title, body]) => ({ title, body })), authorId: author.id,
        status: "PUBLISHED", publishedAt: new Date(now + i * 1000),
        questions: { create: questions.map(([prompt, options, answerIndex, explanation], position) => ({ prompt, options, answerIndex, explanation, position })) },
      },
    });
  }

  const sample = { organisation: "Sample Commission", status: "PUBLISHED", categoryId: ssc.id, body: "## How to apply\n\nThis is sample text. Replace it with the real steps and official links." } as const;
  const alerts: Omit<Prisma.ExamAlertUncheckedCreateInput, keyof typeof sample>[] = [
    { slug: "sample-answer-key", title: "Sample answer key released", summary: "Sample alert that shows how an answer key update looks.", type: "ANSWER_KEY" },
    { slug: "sample-admit-card", title: "Sample admit card available", summary: "Sample alert that shows how an admit card update looks.", type: "ADMIT_CARD" },
    { slug: "sample-exam-notification", title: "Sample recruitment notification", summary: "Sample alert that shows vacancies, dates and the breaking banner.", type: "NOTIFICATION", vacancies: 12500, eligibility: "Graduate, age 18 to 32", applyStart: new Date("2027-01-10"), applyEnd: new Date("2027-02-15"), isUrgent: true },
  ];
  for (const [i, a] of alerts.entries()) {
    await db.examAlert.upsert({
      where: { locale_slug: { locale: "EN", slug: a.slug } }, update: {},
      create: { ...sample, ...a, publishedAt: new Date(now + i * 1000) },
    });
  }
}

main().finally(() => db.$disconnect());
