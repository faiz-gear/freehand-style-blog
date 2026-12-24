import { Ribbon } from "~/components/desktop/Icons";

export function PreviewBody({ slug }: { slug: string }) {
  if (slug === "css-center")
    return (
      <>
        <p>
          我在自我介绍里写过，值得骄傲的是，我可以成功地用 CSS
          居中一个元素。那就拿桌面上的蝴蝶结试试。
        </p>
        <div className="codebox">
          <pre>
            <code>
              <b>.box</b>
              {" {\n  "}
              <em>display</em>
              {": grid;\n  "}
              <em>place-items</em>
              {": center;\n}"}
            </code>
          </pre>
          <div className="demo">
            <Ribbon />
          </div>
        </div>
        <p>
          有了 <code>place-items: center</code>
          ，不管盒子的宽高怎么变，蝴蝶结都会留在中间。
        </p>
      </>
    );
  if (slug === "sketchbook")
    return (
      <>
        <p>
          我想让博客像一本翻开的手账。纸面留一点颜色，标题下面添一道水彩波浪线，就有了随手记笔记的感觉。
        </p>
        <p>正文用深色墨水。页面上的颜色越多，阅读的地方越要留白。</p>
      </>
    );
  return (
    <p>
      我大学主修电子商务，后来选择了写代码。我很庆幸有机会不断接触新事物和新技术，感受互联网的魅力。
    </p>
  );
}
