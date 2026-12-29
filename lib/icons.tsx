import type { IconType } from "react-icons";
import {
  SiCelery, SiClaude, SiDocker, SiFastapi, SiGit, SiGithubactions, SiGo, SiI18Next, SiJavascript, SiKeycloak, SiLinux,
  SiMysql, SiN8N, SiNextdotjs, SiNodedotjs, SiOllama, SiOpenapiinitiative, SiPostgresql, SiPydantic, SiPytest, SiPython,
  SiRadixui, SiReact, SiReacthookform, SiReactquery, SiReacttable, SiSqlalchemy, SiStorybook, SiTailwindcss, SiTemporal,
  SiTestinglibrary, SiTypescript, SiVite, SiVitest, SiZod,
} from "react-icons/si";
import { TbBrandReactNative } from "react-icons/tb";

export const icons: Record<string, IconType> = {
  "Claude Code": SiClaude, TypeScript: SiTypescript, Python: SiPython, React: SiReact, Go: SiGo, FastAPI: SiFastapi,
  "Next.js": SiNextdotjs, PostgreSQL: SiPostgresql, n8n: SiN8N, Ollama: SiOllama, "Node.js": SiNodedotjs, MySQL: SiMysql,
  "React Native": TbBrandReactNative, JavaScript: SiJavascript, SQLAlchemy: SiSqlalchemy, Pydantic: SiPydantic,
  Celery: SiCelery, Temporal: SiTemporal, OpenAPI: SiOpenapiinitiative, "React Query": SiReactquery,
  "TanStack Table": SiReacttable, "React Hook Form": SiReacthookform, Zod: SiZod, TailwindCSS: SiTailwindcss,
  "Radix UI": SiRadixui, Storybook: SiStorybook, i18next: SiI18Next, Vitest: SiVitest, pytest: SiPytest,
  "Testing Library": SiTestinglibrary, Keycloak: SiKeycloak, Vite: SiVite, Docker: SiDocker, Git: SiGit,
  "GitHub Actions": SiGithubactions, Linux: SiLinux,
};
