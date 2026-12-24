import { groups } from "~/lib/profile";

export const metadata = {
  title: "技能清单",
  description: "Lyle Lu 的技术栈和专业领域。",
};
export default function SkillsPage() {
  return (
    <section className="panel">
      <h1>技能清单</h1>
      {groups.map(({ label, items }) => (
        <section key={label}>
          <h2>{label}</h2>
          <div className="chips">
            {items.map(({ name, description }) => (
              <span key={name} className="tag" title={description}>
                {name}
              </span>
            ))}
          </div>
        </section>
      ))}
      <h2>开发工具与技能</h2>
      <div className="chips">
        {[
          "Git 版本控制",
          "Docker 容器化",
          "前端性能优化",
          "响应式设计",
          "Web 应用架构设计",
        ].map((item) => (
          <span key={item} className="tag">
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
