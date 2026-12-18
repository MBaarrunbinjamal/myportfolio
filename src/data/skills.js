export const categories = [
  {
    id: "frontend",
    label: "Frontend",
    blurb: "Interfaces built with React and Angular, plus real-time 3D on the web with Three.js.",
  },
  {
    id: "backend",
    label: "Backend",
    blurb: "Server side work in Node and Express, plus PHP, Laravel and the .NET stack.",
  },
  {
    id: "data",
    label: "Databases",
    blurb: "MongoDB and SQL for application data, and Firebase for mobile.",
  },
  {
    id: "ai",
    label: "AI & Intelligent Systems",
    blurb: "Where I am heading: AI APIs, vision and voice in the browser, and AI agents.",
  },
  {
    id: "mobile",
    label: "Mobile",
    blurb: "Cross-platform apps with Flutter and Dart.",
  },
  {
    id: "tools",
    label: "Tools & CMS",
    blurb: "WordPress, SEO, and the Git and Vercel workflow.",
  },
];

export const skills = [
  { id: "react", name: "React", cat: "frontend", status: "used", projects: ["Fitness tracker"], note: "Component-driven user interfaces." },
  { id: "angular", name: "Angular", cat: "frontend", status: "used", projects: ["Angular folio"], note: "Structured front ends with TypeScript tooling." },
  { id: "htmlcss", name: "HTML & CSS", cat: "frontend", status: "used", projects: ["Blooming Petals"], note: "The foundation of everything I put on screen." },
  { id: "javascript", name: "JavaScript", cat: "frontend", status: "used", projects: ["COSMOS", "Fitness tracker"], note: "The language my web work is built on." },
  { id: "threejs", name: "Three.js & WebGL", cat: "frontend", status: "used", projects: ["COSMOS"], note: "Real-time 3D scenes in the browser, including this portfolio." },
  { id: "uiux", name: "UI/UX Design", cat: "frontend", status: "practiced", projects: [], note: "Layout, hierarchy and interaction design for the products I build." },

  { id: "node", name: "Node.js", cat: "backend", status: "used", projects: ["Fitness tracker", "Gemini chatbot"], note: "JavaScript on the server." },
  { id: "express", name: "Express", cat: "backend", status: "used", projects: ["Fitness tracker", "Gemini chatbot"], note: "REST APIs and middleware." },
  { id: "php", name: "PHP", cat: "backend", status: "used", projects: ["Elegant Salon", "Propello"], note: "Server rendered applications." },
  { id: "laravel", name: "Laravel", cat: "backend", status: "used", projects: ["Elegant Salon", "Propello"], note: "MVC applications with Eloquent and Blade." },
  { id: "aspnet", name: "ASP.NET", cat: "backend", status: "used", projects: ["Ecosystem"], note: "MVC web applications on the .NET stack." },
  { id: "csharp", name: "C#", cat: "backend", status: "used", projects: ["Ecosystem"], note: "Backend logic for the .NET projects." },

  { id: "mongodb", name: "MongoDB", cat: "data", status: "used", projects: ["Fitness tracker", "Gemini chatbot"], note: "Document storage for MERN applications." },
  { id: "sql", name: "MySQL & SQL", cat: "data", status: "used", projects: ["Elegant Salon", "Propello", "Ecosystem"], note: "Relational schemas and queries." },
  { id: "firebase", name: "Firebase", cat: "data", status: "used", projects: ["Techwiz7 app"], note: "Realtime data and backend services for a Flutter app." },

  { id: "gemini", name: "Gemini API", cat: "ai", status: "used", projects: ["Gemini chatbot"], note: "Generative AI behind a chatbot with a Node and MongoDB backend." },
  { id: "mediapipe", name: "MediaPipe", cat: "ai", status: "used", projects: ["COSMOS"], note: "Camera based hand tracking in the browser." },
  { id: "speech", name: "Web Speech API", cat: "ai", status: "used", projects: ["COSMOS"], note: "Voice input in the browser." },
  { id: "agents", name: "AI Agents", cat: "ai", status: "exploring", projects: [], note: "Exploring how tool-using agents are designed and built." },
  { id: "python", name: "Python", cat: "ai", status: "exploring", projects: [], note: "The language I am growing into for AI work." },

  { id: "flutter", name: "Flutter", cat: "mobile", status: "used", projects: ["Techwiz7 app"], note: "Cross-platform mobile interfaces." },
  { id: "dart", name: "Dart", cat: "mobile", status: "used", projects: ["Techwiz7 app"], note: "The language behind Flutter." },

  { id: "wordpress", name: "WordPress", cat: "tools", status: "practiced", projects: [], note: "Content-managed sites for clients." },
  { id: "seo", name: "SEO", cat: "tools", status: "practiced", projects: [], note: "Search friendly structure and metadata." },
  { id: "git", name: "Git & GitHub", cat: "tools", status: "used", projects: ["Public GitHub repos"], note: "Version control and collaboration." },
  { id: "vercel", name: "Vercel", cat: "tools", status: "used", projects: ["Fitness tracker", "Gemini chatbot"], note: "Deploying front ends and APIs." },
];

export const links = [
  ["react", "javascript"],
  ["react", "htmlcss"],
  ["react", "uiux"],
  ["angular", "javascript"],
  ["threejs", "javascript"],
  ["threejs", "mediapipe"],
  ["mediapipe", "speech"],
  ["node", "javascript"],
  ["node", "express"],
  ["express", "mongodb"],
  ["node", "gemini"],
  ["gemini", "agents"],
  ["python", "agents"],
  ["php", "laravel"],
  ["laravel", "sql"],
  ["php", "wordpress"],
  ["aspnet", "csharp"],
  ["aspnet", "sql"],
  ["flutter", "dart"],
  ["flutter", "firebase"],
  ["htmlcss", "seo"],
  ["git", "vercel"],
];

export const statusLabels = {
  used: "Used in projects",
  exploring: "Exploring",
  practiced: "Practiced",
};