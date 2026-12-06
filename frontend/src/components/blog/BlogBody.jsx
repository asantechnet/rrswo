import { Fragment } from "react";

function renderNode(node, key) {
  if (!node || typeof node !== "object") return null;
  const children = Array.isArray(node.content) ? node.content.map((child, i) => renderNode(child, i)) : null;
  if (node.type === "text" && typeof node.text === "string") {
    return <Fragment key={key}>{(Array.isArray(node.marks) ? node.marks : []).reduce((value, mark, i) => {
      switch (mark?.type) {
        case "bold": return <strong key={i}>{value}</strong>;
        case "italic": return <em key={i}>{value}</em>;
        case "underline": return <u key={i}>{value}</u>;
        case "strike": return <s key={i}>{value}</s>;
        case "code": return <code key={i}>{value}</code>;
        case "link": { const href = mark.attrs?.href; return typeof href === "string" && /^https?:\/\//i.test(href) ? <a key={i} className="text-brand-primary underline" href={href} rel="noopener noreferrer">{value}</a> : value; }
        default: return value;
      }
    }, node.text)}</Fragment>;
  }
  switch (node.type) {
    case "image": { const src = node.attrs?.src; const safe = typeof src === "string" && (/^https?:\/\//i.test(src) || /^\/(?!\/)/.test(src)); const width = [320, 640, 960].includes(node.attrs?.width) ? node.attrs.width : undefined; return safe ? <img key={key} src={src} alt={node.attrs?.alt ?? ""} width={width} className="my-6 h-auto max-w-full" loading="lazy" /> : null; }
    case "doc": return <Fragment key={key}>{children}</Fragment>;
    case "paragraph": return <p key={key} className="mb-6">{children}</p>;
    case "heading": return node.attrs?.level === 3 ? <h3 key={key} className="mb-4 mt-8 font-heading text-h4 font-bold">{children}</h3> : <h2 key={key} className="mb-4 mt-8 font-heading text-h3 font-bold">{children}</h2>;
    case "blockquote": return <blockquote key={key} className="my-9 border-s-4 border-brand-secondary bg-surface-muted px-6 py-6 font-heading text-h4 font-bold leading-relaxed text-brand-primary sm:px-8 [&_p]:mb-0 [&_p]:pb-0">{children}</blockquote>;
    case "bulletList": return <ul key={key} className="mb-6 list-disc ps-6">{children}</ul>;
    case "orderedList": return <ol key={key} className="mb-6 list-decimal ps-6" start={Number.isInteger(node.attrs?.start) ? node.attrs.start : 1}>{children}</ol>;
    case "listItem": return <li key={key}>{children}</li>;
    case "hardBreak": return <br key={key} />;
    case "horizontalRule": return <hr key={key} className="my-6" />;
    default: return null;
  }
}
export default function BlogBody({ document }) { return renderNode(document, "root"); }
