
import { writeFileSync } from 'fs';
import { COURSE_MODULES, COURSE_RESOURCES } from '../src/data/courseCurriculum.ts';
import { AI_BOOKS_KNOWLEDGE_BASE } from '../src/data/aiBooksKnowledgeBase.ts';
writeFileSync(new URL('./.kb-export.json', import.meta.url), JSON.stringify({
  modules: COURSE_MODULES.map(m => ({ id: m.id, resourceIds: m.resourceIds })),
  resources: COURSE_RESOURCES.map(r => ({ id: r.id, title: r.title, url: r.url, sourceType: r.sourceType })),
  books: AI_BOOKS_KNOWLEDGE_BASE.map(b => ({
    id: b.id, title: b.title, externalUrl: b.externalUrl, repoPath: b.repoPath,
    category: b.category, courseApplication: b.courseApplication, targetModules: b.targetModules
  }))
}));
