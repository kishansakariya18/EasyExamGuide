import { GoogleButton } from "./google-button";

export const metadata = { title: "Log in", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-sm p-8 text-center">
      <h1 className="text-2xl font-bold">Log in</h1>
      <GoogleButton />
    </main>
  );
}
