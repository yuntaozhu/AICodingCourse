export type DepthLevel = "axiom" | "mechanism" | "evidence";

export interface DepthLensBlock {
  depth: DepthLevel;
  title?: string;
  body: string;
}

export interface DepthLensSpec {
  blocks: DepthLensBlock[];
  defaultDepth?: DepthLevel;
}

export function parseDepthLensMarkdown(markdown: string): DepthLensBlock[] {
  const blocks: DepthLensBlock[] = [];
  const re = /<!--\s*depth:(axiom|mechanism|evidence)\s*-->\s*([\s\S]*?)(?=<!--\s*depth:|$)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markdown))) {
    const depth = m[1].toLowerCase() as DepthLevel;
    const chunk = m[2].trim();
    const titleMatch = /^###\s+(.+)$/m.exec(chunk);
    blocks.push({
      depth,
      title: titleMatch?.[1]?.trim(),
      body: titleMatch ? chunk.replace(titleMatch[0], "").trim() : chunk,
    });
  }
  return blocks;
}
