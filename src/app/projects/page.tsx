import { projects } from "~/lib/profile";

export const metadata = {
  title: "我的项目",
  description: "前端开发、设计和创意项目。",
};
export default function ProjectsPage() {
  return (
    <section className="panel">
      <h1>我的项目</h1>
      {projects.map(({ name, description, tools, category }) => (
        <details key={name} className="project">
          <summary className="row">
            <span className="row-copy">
              <strong>{name}</strong>
              <span>{description}</span>
            </span>
          </summary>
          <div className="chips">
            <span>{category}</span>
            {tools.map((tool) => (
              <span className="tag" key={tool}>
                {tool}
              </span>
            ))}
          </div>
        </details>
      ))}
    </section>
  );
}
