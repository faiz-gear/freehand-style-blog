import { contacts, site } from "~/lib/profile";

export const metadata = {
  title: "联系我",
  description: `${site.availability}。`,
};

export default function ContactPage() {
  return (
    <section className="panel">
      <h1>联系我</h1>
      <p>{site.availability}。</p>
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
