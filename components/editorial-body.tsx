import { isTipTapJsonBody } from "@/lib/tiptap/document";
import { TiptapContent } from "./tiptap/content";

export function EditorialBody({ body }: { body: string | string[] }) {
  const style = "content-prose text-base leading-8 text-ink/75";
  const singleBody = typeof body === "string" ? body : body.length === 1 ? body[0] : "";
  if (isTipTapJsonBody(singleBody)) {
    return <TiptapContent body={singleBody} className={style} />;
  }
  const blocks = typeof body === "string" ? body.trim().split(/\n\s*\n/) : body;

  return (
    <div className={style}>
      {blocks.map((block, index) => {
        const heading = /^## ([^\n]+)$/.exec(block);
        return heading
          ? <h2 key={index}>{heading[1]}</h2>
          : <p className="whitespace-pre-line" key={index}>{block}</p>;
      })}
    </div>
  );
}
