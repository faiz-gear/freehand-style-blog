import { contacts } from "~/lib/profile";

export const metadata = {
  title: "联系我",
  description: "与 Lyle Lu 聊聊编程、设计与生活。",
};

export default function ContactPage() {
  return (
    <section className="panel">
      <h1>联系我</h1>
      <p>欢迎和我聊聊编程、设计与生活。</p>
      {contacts.map(([name, label, url]) => (
        <a
          className="row"
          key={name}
          href={url}
          target={url.startsWith("mailto:") ? undefined : "_blank"}
          rel="noreferrer"
        >
          <strong>{name}</strong>
          <span className="row-end">{label}</span>
        </a>
      ))}
    </section>
  );
}
