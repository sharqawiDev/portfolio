// Everything the page says lives here. Edit this file to update the site.

export const links = {
  resume: "https://drive.google.com/file/d/1vyd08AzLKZkMhKzdxq2DYnla-gMpmFuK/view?usp=sharing",
  github: "https://github.com/sharqawiDev",
  linkedin: "https://linkedin.com/in/sharqawiDev",
  email: "sharqawi.dev@gmail.com",
};

export const intro = {
  role: "Senior Software Engineer",
  place: "Riyadh, Saudi Arabia",
};

export const jobs = [
  {
    company: "Mozn",
    role: "Senior Software Engineer (Promoted twice)",
    period: "Aug 2022 to present",
    logo: "/assets/mozn-logo.png",
    points: [
      "Building backend services for transaction monitoring in Python with FastAPI, SQLAlchemy and Alembic, covered by pytest",
      "Using Claude Code every day with shared project rules, custom skills and MCP servers, plus AI-assisted code review and testing",
      "Developed comprehensive financial transaction screening web application using React 18 and TypeScript with 40+ page components and 100+ reusable UI components",
      "Engineered complex rule builder interface with drag-and-drop functionality for pre-screening and post-screening rules",
      "Architected scalable frontend application using React Query and Zustand, reducing unnecessary API calls",
      "Built enterprise-grade authentication system with Keycloak, implementing OAuth 2.0, JWT, and PBAC",
      "Led code reviews and mentored junior developers on React, TypeScript, and testing best practices",
    ],
    tags: ["React", "TypeScript", "Python", "FastAPI", "Go", "MySQL", "Claude Code", "React Query", "TailwindCSS", "Playwright", "Vitest", "Keycloak"],
  },
  {
    company: "Alinma Bank, AlinmaPay",
    role: "Frontend Developer",
    period: "Mar 2021 to Aug 2022",
    logo: "/assets/alinmapay-logo.svg",
    points: [
      "Developed and implemented multiple pages for the AlinmaPay mobile e-wallet application",
      "Created HTTP handlers and services to facilitate seamless integration with backend RESTful APIs",
      "Designed and built user-facing features to enhance the mobile banking experience",
      "Debugged and resolved critical defects in production ensuring reliability and performance",
    ],
    tags: ["TypeScript", "RESTful APIs", "Mobile Development", "Fintech"],
  },
  {
    company: "Nana",
    role: "IoT Engineer",
    period: "Jan 2020 to Mar 2021",
    logo: "/assets/nana-logo.webp",
    points: [
      "Designed and developed IoT products encompassing both hardware and software solutions for retail automation",
      "Built mobile applications using React Native for IoT device control, monitoring, and diagnostics",
      "Created web applications with React and Firebase for real-time communication with IoT devices",
      "Developed innovative solutions including automated product photography systems and inventory tracking devices",
    ],
    tags: ["React Native", "React", "Firebase", "IoT", "Arduino", "Raspberry Pi"],
  },
];

export const skillGroups = [
  { title: "AI engineering", skills: ["Claude Code", "MCP servers", "Agent skills", "Spec-driven development", "AI code review", "AI-assisted testing", "n8n", "Ollama"] },
  { title: "Languages and frameworks", skills: ["TypeScript", "React", "Next.js", "Python", "Go", "Node.js", "React Native", "JavaScript", "SQL"] },
  { title: "Backend and APIs", skills: ["FastAPI", "PostgreSQL", "MySQL", "SQLAlchemy", "Alembic", "Pydantic", "Celery", "Temporal", "gRPC and Protobuf", "RESTful APIs", "OpenAPI"] },
  { title: "State and data", skills: ["React Query", "TanStack Table", "Zustand", "React Hook Form", "Zod", "Orval"] },
  { title: "UI and styling", skills: ["TailwindCSS", "Radix UI", "Storybook", "dnd kit", "i18next"] },
  { title: "Testing and quality", skills: ["Playwright", "Vitest", "pytest", "Testing Library"] },
  { title: "Auth and security", skills: ["Keycloak", "OAuth 2.0", "JWT", "PKCE", "PBAC"] },
  { title: "Build tools and DevOps", skills: ["Docker", "GitHub Actions", "Vite", "Git", "Linux"] },
  { title: "Graphics and animation", skills: ["Motion", "Skia (CanvasKit)", "SkSL shaders"] },
];

export interface Project {
  title: string;
  summary: string;
  description: string;
  tags: string[];
  image: string;
  /** "whole" shows the full image, for phone screens. "fill" crops it to the card. */
  fit: "whole" | "fill";
  github?: string;
}

export const projects: Project[] = [
  {
    title: "Focal",
    summary: "AML compliance and fraud prevention at Mozn",
    description:
      "FOCAL by Mozn is a suite of products that use AI and machine learning to answer the challenges of AML compliance and fraud prevention in emerging markets.",
    tags: ["React", "TypeScript", "AI/ML", "Fintech"],
    image: "/assets/focal.webp",
    fit: "fill",
  },
  {
    title: "AlinmaPay",
    summary: "Mobile e-wallet for Alinma Bank",
    description:
      "An e-wallet that lets people pay for purchases from their phone, transfer money to other users and pay their bills.",
    tags: ["TypeScript", "Mobile", "Fintech"],
    image: "/assets/alinmapay.png",
    fit: "whole",
  },
  {
    title: "Nana Baqala Helper",
    summary: "A pocket-sized device for grocery stores",
    description:
      "An IoT device that helps stores keep more items available. It is cheap, compact and easy to deliver.",
    tags: ["IoT", "Arduino", "React Native", "Hardware"],
    image: "/assets/baqala helper.png",
    fit: "fill",
  },
  {
    title: "AZM",
    summary: "Third place, Al-Qasim Hackathon",
    description:
      "A real-time system that helps farmers monitor their crops. It can also detect future diseases and soil fertility levels.",
    tags: ["IoT", "Real-time", "Agriculture"],
    image: "/assets/azm_hackathon.jpeg",
    fit: "fill",
  },
  {
    title: "Baqala Helper App",
    summary: "Controls the devices over a serial link",
    description:
      "A React Native app that connects to Baqala Helper devices and controls them through a hardware serial protocol.",
    tags: ["React Native", "Serial protocol", "IoT"],
    image: "/assets/baqala_app_2.jpg",
    fit: "whole",
    github: "https://github.com/sharqawiDev/rn_serial",
  },
  {
    title: "Nana BLE Scanner",
    summary: "Finds and configures devices over Bluetooth",
    description:
      "A React Native app that uses Bluetooth Low Energy to connect to Baqala Helper devices, configure them and read their data.",
    tags: ["React Native", "Bluetooth LE", "IoT"],
    image: "/assets/ble_scanner.jpg",
    fit: "whole",
    github: "https://github.com/sharqawiDev/BLE",
  },
];

export const achievements = [
  {
    title: "Full Stack Developer Bootcamp",
    date: "2024",
    description: "Mentored aspiring developers through an intensive, hands-on program on modern web technologies.",
    image: "/assets/bootcamp.jpeg",
  },
  {
    title: "Introduction to Fintech",
    date: "2021",
    description: "HKUx certificate covering financial technology, blockchain and digital currency.",
    image: "/assets/HKUx HKU_08x Certificate _ edX.jpg",
  },
  {
    title: "React Nanodegree",
    date: "2020",
    description: "Udacity program covering React and React Native.",
    image: "/assets/React.jpg",
  },
  {
    title: "Full Stack Nanodegree",
    date: "2018",
    description: "Udacity program teaching full-stack web development through projects.",
    image: "/assets/full-stack.jpg",
  },
];
