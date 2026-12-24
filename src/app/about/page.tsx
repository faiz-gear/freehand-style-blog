import { biography } from "~/lib/profile";
import Link from "next/link";

export const metadata = {
  title: "关于我",
  description: "了解 Lyle Lu 的经历、技能和兴趣。",
};

export default function AboutPage() {
  return (
    <section className="panel">
      <h1>嗨，我是 Lyle Lu</h1>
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
