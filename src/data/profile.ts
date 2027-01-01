export type Category = 'ai' | 'fullstack' | 'games'

export interface ProjectLink {
  label: string
  href: string
}

export interface Project {
  id: string
  title: string
  tagline: string
  description: string
  stack: string[]
  categories: Category[]
  /** Single primary link (kept for older entries). */
  link?: ProjectLink
  /** Several direct links; takes precedence over `link` when present. */
  links?: ProjectLink[]
  status?: string
}

/** All of a project's links, whether it uses `links` or the single `link`. */
export function projectLinks(p: Pick<Project, 'link' | 'links'>): ProjectLink[] {
  return p.links?.length ? p.links : p.link ? [p.link] : []
}

export const ragEngineLinks: ProjectLink[] = [
  { label: 'GitHub', href: 'https://github.com/DevMehta/RAG-Curation-Engine' },
  { label: 'PyPI', href: 'https://pypi.org/project/curation-engine/' },
  { label: 'Docker Hub', href: 'https://hub.docker.com/r/derikmajin/rag-curation-engine' },
]

export const projects: Project[] = [
  {
    id: 'rag-curation-engine',
    title: 'RAG Curation Engine',
    tagline: 'Open-source tooling for RAG and training datasets',
    description:
      'Apache-2.0 Python toolkit I created and maintain. Runs locally and turns messy HTML, Markdown, chat logs and CSV exports into clean, deduplicated chunks with a readiness report.',
    stack: ['Python', 'RAG', 'JSONL', 'Docker'],
    categories: ['ai'],
    link: ragEngineLinks[0],
    links: ragEngineLinks,
    status: 'Open source',
  },
  {
    id: 'read-aloud',
    title: 'Read Aloud Auto Next',
    tagline: 'Hands-free web reading extension',
    description:
      'Published Chrome extension with automatic multi-page navigation, DOM text extraction and synchronized text-to-speech. Monetized through Patreon.',
    stack: ['JavaScript', 'Chrome Extension API', 'TTS'],
    categories: ['games'],
    link: {
      label: 'Chrome Web Store',
      href: 'https://chromewebstore.google.com/detail/read-aloud-auto-next-nove/hofdhgialpedbclcgdagnggkpcjekkeb',
    },
    status: 'Published',
  },
  {
    id: 'prashnottari',
    title: 'Prashnottari',
    tagline: 'Real-time multiplayer quiz platform',
    description:
      'Flask + Socket.IO quiz app with WebSocket state sync, room matchmaking and concurrent live leaderboard updates.',
    stack: ['Python', 'Flask', 'Socket.IO', 'JavaScript'],
    categories: ['fullstack'],
    link: { label: 'GitHub', href: 'https://github.com/DevMehta/Prashnottari' },
  },
  {
    id: 'tether',
    title: 'Tether',
    tagline: 'WebGL physics action game · GMTK Game Jam',
    description:
      'Browser-based action game with custom rope/tether physics (reel-in / reel-out controls), hand-built Blender assets and tuned WebGL performance.',
    stack: ['Unity', 'C#', 'Blender', 'WebGL'],
    categories: ['games'],
    link: { label: 'Play on itch.io', href: 'https://vert3d.itch.io/tether' },
    status: 'Playable',
  },
  {
    id: 'space-rein',
    title: 'Space Rein',
    tagline: '3D Android space game',
    description: 'A 3D space game for Android built in Unity with C#, with assets and animation created in Blender.',
    stack: ['Unity 3D', 'C#', 'Blender', 'Android'],
    categories: ['games'],
    link: { label: 'Amazon Appstore', href: 'https://www.amazon.com/Vibes-SpaceRein/dp/B0973M966K' },
    status: 'Published',
  },
  {
    id: 'artisto',
    title: 'Artisto',
    tagline: 'Artist-booking platform',
    description:
      'Marketplace connecting clients with performers such as singers, DJs, and painters for hourly or full-day event bookings.',
    stack: ['React', 'Node.js'],
    categories: ['fullstack'],
    status: 'Client work',
  },
  {
    id: 'adhd-ar',
    title: 'ADHD AR Assistant',
    tagline: 'AR game + productivity suite for people with ADHD',
    description:
      'Freelance Unity AR application: an interactive AR game built to the client’s spec, a to-do list and Pomodoro timer, and an AI chatbot powered by the OpenAI API.',
    stack: ['Unity AR', 'C#', 'OpenAI API'],
    categories: ['ai', 'games'],
    status: 'Freelance · 2024',
  },
  {
    id: 'face-recog',
    title: 'Real-Time Face Detection & Recognition',
    tagline: 'Streaming computer-vision service',
    description:
      'Real-time face detection and recognition over live video streams, with results pushed to clients through Socket.IO.',
    stack: ['OpenCV', 'TensorFlow', 'PyTorch', 'Socket.IO', 'Python'],
    categories: ['ai', 'fullstack'],
    status: 'Shipped at Protonshub',
  },
  {
    id: 'accsoft',
    title: 'AccSoft 2.0 ERP',
    tagline: 'Educational ERP used by multiple institutions',
    description:
      'Backend modules and SQL Server stored procedures generating dynamic marksheets and attendance reports using PIVOT reshaping, parameterized multi-table queries, hash indexing and TRY…CATCH error handling.',
    stack: ['ASP.NET', 'C#', 'SQL Server', 'JavaScript'],
    categories: ['fullstack'],
    status: 'Emperor Solutions',
  },
]

export interface Role {
  title: string
  org: string
  place?: string
  link?: ProjectLink
  period: string
  points: string[]
}

export const experience: Role[] = [
  {
    title: 'AI Trainer (Contract)',
    org: 'DataAnnotation',
    place: 'Remote',
    period: 'Oct 2026 – Present',
    points: [
      'Python and JavaScript debugging with careful edge-case analysis.',
      'Clear technical writing on code quality and security best practices.',
    ],
  },
  {
    title: 'Freelance Web Developer',
    org: 'Gaurav D Jain and Associates',
    link: { label: 'gdjca.in', href: 'https://gdjca.in' },
    period: 'Jan 2027',
    points: [
      'Shipped a responsive, zero-dependency site for a chartered accountancy firm on Cloudflare Workers Static Assets. Migrated DNS and configured SPF, DKIM and DMARC for Zoho Mail.',
    ],
  },
  {
    title: 'Associate Software Engineer (Python + React)',
    org: 'Protonshub Technologies Pvt. Ltd.',
    place: 'Indore, India',
    period: 'Jan 2024 – Aug 2026',
    points: [
      'Independently designed and built a QBO → Xero financial data migration platform (Flask, React, Docker, Redis, AWS RDS, OAuth2), cutting manual accounting effort by ~80%.',
      'Built generalized retry logic: OAuth2 refresh on 401, exponential backoff on 429, idempotency keys and checkpointed, resumable jobs.',
      'Led a team of 3 junior engineers extending the platform to other accounting systems for the same client.',
      'Shipped real-time face detection & recognition (OpenCV, TensorFlow/PyTorch, Socket.IO) and the Artisto booking platform.',
      'Secure REST APIs, background jobs, webhook workflows, and GitHub Actions CI/CD with Docker.',
    ],
  },
  {
    title: 'Freelance Developer (Client Project)',
    org: 'Independent',
    place: 'Remote',
    period: 'Aug 2024',
    points: ['Unity AR application for people with ADHD, with productivity tooling and an OpenAI-powered chatbot.'],
  },
  {
    title: 'Full Stack Web Developer Intern (.NET)',
    org: 'Emperor Solutions',
    place: 'Indore, India',
    period: 'Feb 2022 – Sep 2022',
    points: [
      'Backend modules for AccSoft 2.0, a multi-institution educational ERP (ASP.NET, SQL Server).',
      'Took ownership of a critical legacy update that had been deprioritized and stabilized it independently.',
    ],
  },
]

export const education = [
  { degree: 'Master of Computer Applications (MCA)', school: 'Shri Govindram Seksaria Institute of Technology and Science (SGSITS), Indore', period: '2022 – 2024' },
  { degree: 'Bachelor of Computer Applications (BCA)', school: 'Prestige Institute of Management and Research (PIMR), Indore', period: '2019 – 2022' },
]

export const certifications = [
  { name: 'Building AI Agents & Agentic AI Systems via Microsoft AutoGen', issuer: 'Udemy', year: '2026' },
  { name: 'Python Workshop Trainer (Microsoft Training)', issuer: 'R Dot Ventures', year: '2024' },
  { name: 'Game Development with Python', issuer: 'Udemy', year: '2021' },
  { name: 'Career Edge: Young Professional', issuer: 'TCS iON', year: '2020' },
]

/** `core` = strongest, most-used skills; highlighted in the Skills matrix. */
export const skills: { group: string; items: string[]; core: string[] }[] = [
  { group: 'Applied AI & LLMs', core: ['LLM pipelines', 'Ollama / Mistral', 'faster-whisper', 'OpenAI API'], items: ['LLM pipelines', 'Ollama / Mistral', 'Hugging Face', 'OpenAI API', 'Microsoft AutoGen', 'faster-whisper', 'pyannote', 'OpenCV', 'TensorFlow', 'PyTorch'] },
  { group: 'Backend & APIs', core: ['Python', 'Flask', 'FastAPI', 'REST'], items: ['Python', 'Flask', 'FastAPI', 'Django', 'Node.js', 'ASP.NET', 'REST', 'WebSockets / Socket.IO', 'Redis', 'OAuth2', 'Webhooks & jobs'] },
  { group: 'Frontend', core: ['React', 'TypeScript'], items: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'] },
  { group: 'Cloud & DevOps', core: ['AWS (RDS, S3, EC2)', 'Docker'], items: ['AWS (RDS, S3, EC2)', 'Cloudflare Workers', 'DNS', 'Docker', 'GitHub Actions', 'Linux', 'FFmpeg'] },
  { group: 'Data', core: ['PostgreSQL'], items: ['PostgreSQL', 'MySQL', 'SQL Server'] },
  { group: 'Games & XR', core: ['Unity', 'C#'], items: ['Unity', 'C#', 'Blender', 'WebGL', 'AR'] },
]
