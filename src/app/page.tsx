import { site } from "~/lib/profile";

export default function HomePage() {
  return <h1 className="sr-only">{site.title}</h1>;
}
