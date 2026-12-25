import { biography, site } from "~/lib/profile";
import Link from "next/link";

export const metadata = {
  title: "关于我",
  description: site.aboutDescription,
};

export default function AboutPage() {
  return (
    <section className="panel">
      <h1>{site.aboutTitle}</h1>
      {biography.map((text) => (
        <p key={text}>{text}</p>
      ))}
      <div className="chips">
        <Link className="tag" href="/contact">
          联系我
        </Link>
        <Link className="tag" href="/projects">
          我的项目
        </Link>
      </div>
    </section>
  );
}
