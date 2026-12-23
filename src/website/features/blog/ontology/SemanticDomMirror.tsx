import { useMemo } from "react";
import { compileOntologyToJsonLd } from "@/data/ontology/compiler";
import type { KnowledgeOntology } from "@/data/ontology/schema";

interface SemanticDomMirrorProps {
  ontology: KnowledgeOntology;
  canonicalUrl: string;
}

/**
 * 人机双轨语义镜像：对视觉隐藏（sr-only），为浏览器 AI 插件、读屏器与爬虫提供无损的 JSON-LD 与 <dl> 关系清单。
 */
export default function SemanticDomMirror({
  ontology,
  canonicalUrl,
}: SemanticDomMirrorProps) {
  const jsonLdText = useMemo(
    () =>
      JSON.stringify(compileOntologyToJsonLd(ontology, canonicalUrl)).replace(
        /</g,
        "\\u003c"
      ),
    [ontology, canonicalUrl]
  );

  return (
    <div data-ontology-semantic-mirror="true">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdText }}
      />
      <div className="sr-only" aria-label="本体知识图谱语义列表">
        <p>{ontology.thesis}</p>
        <dl>
          {ontology.entities.map((entity) => (
            <div key={entity.id}>
              <dt>
                {entity.label}（{entity.type} · {entity.epistemicStatus}）
              </dt>
              <dd>{entity.summary}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
