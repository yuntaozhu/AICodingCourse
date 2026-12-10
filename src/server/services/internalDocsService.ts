import fs from "node:fs";
import path from "node:path";

export interface InternalDocDescriptor {
  id: "control-architecture" | "curriculum-index";
  filename: string;
  title: string;
  audienceNotice: string;
}

export const INTERNAL_INSTRUCTOR_DOCS: InternalDocDescriptor[] = [
  {
    id: "control-architecture",
    filename: "CODING_EVERYTHING_CONTROL_ARCHITECTURE.md",
    title: "内部控制面架构与教研基准手册",
    audienceNotice: "仅限内部讲师、合作校教研组与管理员查阅，严禁直接分发给学员或对外印刷。",
  },
  {
    id: "curriculum-index",
    filename: "CODING_EVERYTHING_CURRICULUM_INDEX.md",
    title: "内部教研资产母库索引（U00–U10 分流映射）",
    audienceNotice: "专供内部教研总控与班主任查源排班使用，对外招生请按三条独立产品线分发。",
  },
];

export interface InternalDocPayload extends InternalDocDescriptor {
  contentMarkdown: string;
  loadedFromDisk: boolean;
}

export function loadInternalInstructorDocs(): InternalDocPayload[] {
  const root = process.cwd();
  return INTERNAL_INSTRUCTOR_DOCS.map((doc) => {
    const filePath = path.join(root, doc.filename);
    if (fs.existsSync(filePath)) {
      return {
        ...doc,
        contentMarkdown: fs.readFileSync(filePath, "utf8"),
        loadedFromDisk: true,
      };
    }
    return {
      ...doc,
      contentMarkdown: `# ${doc.title}\n\n> 当前部署环境未找到本地文件 \`${doc.filename}\`，请联系管理员同步内部教研文档目录。`,
      loadedFromDisk: false,
    };
  });
}
