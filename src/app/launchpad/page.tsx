import Link from "next/link";
import { files } from "~/components/desktop/navigation";
export const metadata = { title: "所有栏目" };
export default function Launchpad() {
  return (
    <section className="panel">
      <h1>所有栏目</h1>
      <nav className="chips">
        {files.map(({ href, title }) => (
          <Link key={href} href={href} className="tag">
            {title}
          </Link>
        ))}
      </nav>
    </section>
  );
}
