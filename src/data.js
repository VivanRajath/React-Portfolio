// All portfolio content lives here. The page, the terminal, the command palette
// and the project explorer all read from this file.
import SAR1 from './images/SAR1.jpg';
import Agri from './images/Agri.jpg';
import ML from './images/ML.jpg';

export const profile = {
  name: 'Vivan Rajath',
  fullName: 'Vivan Rajath Nagasandra H',
  role: 'AI engineer building coding agents and the platforms they run on',
  location: 'Bengaluru, Karnataka, India',
  email: 'vivanrajath999@gmail.com',
  phone: '+91 9482779290',
  github: 'https://github.com/VivanRajath',
  linkedin: 'https://www.linkedin.com/in/vivan-rajath-178a6a348/',
  resume:
    'https://drive.google.com/file/d/1Pdxk34KDrLyVEdi8Rt98L7HaE4CqKS-g/view?usp=drive_link',
  summary:
    'I build prompt-to-app and coding-agent platforms end to end: Monarch, a self-hosted cloud IDE with a multi-agent team inside, and jr-arch, an open-source coding agent for the terminal.',
};

export const sections = [
  { id: 'projects', label: 'Work', file: 'work.ts' },
  { id: 'about', label: 'About', file: 'about.md' },
  { id: 'experience', label: 'Experience', file: 'experience.log' },
  { id: 'publications', label: 'Publications', file: 'papers.bib' },
  { id: 'contact', label: 'Contact', file: 'contact.sh' },
];

export const categories = [
  'AI Agents',
  'RAG & LLM',
  'ML & CV',
  'SAR Research',
  'Dev Tools',
  'Embedded',
];

// "AI Agents" -> "ai-agents", used for the category colour classes.
export const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Leave a link url empty or "#" and it will not be rendered.
export const projects = [
  {
    id: 'monarch',
    aliases: ['jr-architect'],
    title: 'Monarch',
    tagline: 'AI-guided cloud IDE and coding-agent platform',
    description:
      'Prompt-to-app builders lose developers as soon as an app needs a real change. Monarch opens any GitHub repository in a full cloud IDE, runs it live in a resource-capped Docker sandbox and lets a multi-agent team edit it in place. Formerly Jr Architect.',
    points: [
      'A single Go binary detects the stack from manifests (19 stacks, 12 prebuilt sandbox images) and runs it with 1 CPU, 1 GB RAM and 100 PIDs.',
      'Ask, Edit and Agent modes stream the orchestrator, classifier, guardrails and developer as a live feed, with diffs and an explicit Apply step.',
      'Build Mode scaffolds an app from a plain-language description and pushes it to the user\'s GitHub.',
      'Google and GitHub sign-in, with tokens stored encrypted and never sent to the browser.',
    ],
    technologies: ['Go', 'Node.js', 'Docker', 'JavaScript', 'Monaco Editor', 'xterm.js', 'WebSockets', 'OAuth', 'GitAgent/OpenGAP'],
    category: 'AI Agents',
    featured: true,
    links: [
      { label: 'Live page', url: 'https://vivanrajath.github.io/monarch-live/' },
      { label: 'Repo', url: 'https://github.com/VivanRajath/Monarch' },
    ],
  },
  {
    id: 'jr-arch',
    install: 'npx jr-arch',
    title: 'jr-arch',
    tagline: 'Coding-agent CLI with guardrails in code',
    description:
      'An open-source coding agent for the terminal, on npm with 50+ downloads. Bring your own model and key. Each run works on its own git branch and can be rolled back.',
    points: [
      'Works with Anthropic, Gemini, Groq, OpenAI, OpenRouter, xAI, Ollama and OpenAI-compatible endpoints.',
      'Per-agent model tiers, token budgets from provider rate limits and confidence-based escalation.',
      'Guardrails enforced in code: secret scan, protected paths, scope fences, no force push, no sudo, network-command blocking and a build gate.',
    ],
    technologies: ['Node.js', 'CLI', 'Guardrails', 'Model routing', 'GitAgent/OpenGAP'],
    category: 'Dev Tools',
    featured: true,
    links: [
      { label: 'npm', url: 'https://www.npmjs.com/package/jr-arch' },
      { label: 'Repo', url: 'https://github.com/VivanRajath/jr-arch' },
    ],
  },
  {
    id: 'reposandbox',
    title: 'RepoSandbox Agent',
    tagline: 'Real-time multi-agent website generator',
    description:
      'A multi-agent system on the GitAgent standard. It scans a Git repository to detect its runtime, rates each edit request by complexity and hands it to a junior, senior or architect agent.',
    points: [
      'Junior agents take single-file edits, seniors multi-file and architects system-level changes.',
      'Agents show a diff before writing, and escalate when a task is beyond their tier.',
      'Extended to generate themed Next.js sites with voice-driven live re-theming.',
    ],
    technologies: ['Next.js', 'GitAgent/OpenGAP', 'Lyzr ADK', 'Multi-agent orchestration'],
    category: 'AI Agents',
    featured: true,
    links: [{ label: 'Repo', url: 'https://github.com/VivanRajath/gitagent-hackathon' }],
  },
  {
    id: 'vox-build',
    title: 'Vox Build',
    tagline: 'Voice-driven website builder',
    description:
      'Describe a website out loud and watch it get built. A Bolna voice agent calls functions on a FastAPI backend to generate, edit, undo and describe the site.',
    points: [
      'Nine agents, including a researcher, copywriter, architect and design critic.',
      'Edits go to the cheapest capable developer and escalate if a patch fails.',
      'Undo history and a live preview over Server-Sent Events. The API key stays on the server.',
    ],
    technologies: ['Python', 'FastAPI', 'React', 'Bolna', 'Server-Sent Events', 'Multi-agent orchestration'],
    category: 'AI Agents',
    featured: true,
    links: [{ label: 'Repo', url: 'https://github.com/VivanRajath/vox-build' }],
  },
  {
    id: 'afterburn',
    title: 'Afterburn',
    tagline: 'AI pull request risk analysis',
    description:
      'Turns post-mortems into a causal knowledge graph, then warns about past incidents when a pull request looks likely to repeat one.',
    points: [
      'Graph of 63 nodes and 83 edges, seeded from public post-mortems.',
      'Each check ends in a silent pass, a cited warning or a multi-hop causal analysis.',
      'Posts comments without blocking the pull request.',
    ],
    technologies: ['Next.js', 'TypeScript', 'GitAgent/OpenGAP', 'Groq', 'Knowledge Graphs'],
    category: 'AI Agents',
    featured: true,
    links: [{ label: 'Repo', url: 'https://github.com/VivanRajath/afterburn' }],
  },
  {
    id: 'gitbot',
    title: 'GitBot',
    tagline: 'Agentic pull request reviewer',
    description:
      'A FastAPI service that receives signature-verified GitHub webhooks, rebuilds the changed files with git apply, lints them with pylint and sends the diffs and findings to Gemini.',
    points: [
      'Returns structured JSON reviews with severity levels.',
      'Recommends Approve, Request changes or Comment.',
    ],
    technologies: ['Python', 'FastAPI', 'Gemini', 'Webhooks', 'Structured outputs'],
    category: 'AI Agents',
    links: [
      { label: 'Live', url: 'https://codereviewer-0nfb.onrender.com/' },
      { label: 'Repo', url: 'https://github.com/VivanRajath/codereviewer' },
    ],
  },
  {
    id: 'ragbot',
    title: 'RAGBOT',
    tagline: 'Document question answering',
    description:
      'A Django app where users upload PDFs and chat with each document. Ingestion and retrieval-grounded answering run in a separate service hosted on Hugging Face.',
    points: [
      'Sign-in, per-document chat and per-user history.',
      'FAISS index metadata is saved per file in the database.',
      'Request timeouts and a fallback response keep the app usable if the service is slow.',
    ],
    technologies: ['Django', 'Hugging Face', 'FAISS', 'RAG'],
    category: 'RAG & LLM',
    links: [
      { label: 'Live', url: 'https://rag-bot-wslw.onrender.com/' },
      {
        label: 'Write-up',
        url: 'https://www.notion.so/Building-RAGBOT-My-Journey-with-Retrieval-Augmented-Generation-26a952ee80e880778e7bc174a7c99b59',
      },
    ],
  },
  {
    id: 'crawl2md',
    install: 'npm install -g crawl2md',
    title: 'crawl2md',
    tagline: 'Websites to Markdown for LLMs',
    description:
      'A CLI on npm, with 450+ downloads, that crawls a site into clean Markdown ready for LLM and RAG pipelines.',
    points: [
      'Re-crawls only what changed, using content hashes.',
      'Chunks by heading, paragraph or token, and exports embedding-ready JSONL.',
      'Extracts a knowledge graph without any LLM calls.',
    ],
    technologies: ['Node.js', 'CLI', 'Web Crawling', 'Knowledge Graphs'],
    category: 'Dev Tools',
    links: [
      { label: 'npm', url: 'https://www.npmjs.com/package/crawl2md' },
      { label: 'Repo', url: 'https://github.com/VivanRajath/crawl2md' },
    ],
  },
  {
    id: 'sandbox-engine-cli',
    install: 'pip install sandbox-engine-cli',
    title: 'sandbox-engine-cli',
    tagline: 'Run any Python project in isolation',
    description:
      'A Go CLI distributed through pip. It detects Flask, FastAPI, Django, Streamlit and Gradio projects, works out their dependencies by reading the code (AST analysis) and runs them in an isolated virtual environment.',
    technologies: ['Go', 'CLI', 'Python', 'Sandboxing'],
    category: 'Dev Tools',
    links: [
      { label: 'PyPI', url: 'https://pypi.org/project/sandbox-engine-cli/' },
      { label: 'Repo', url: 'https://github.com/VivanRajath/sandbox-engine' },
    ],
  },
  {
    id: 'sartoeo',
    title: 'SAR-to-EO Image Translation (Pix2Pix cGAN)',
    description:
      'Conditional GAN that translates single-channel Sentinel-1 SAR imagery into Sentinel-2 RGB optical images. A ~54M-parameter U-Net generator supervised by a 70x70 PatchGAN discriminator, with an L1 + adversarial objective and full SSIM/PSNR/LPIPS/FID evaluation. Built as the GalaxEye Space AI Research assignment.',
    technologies: ['PyTorch', 'Pix2Pix cGAN', 'U-Net', 'PatchGAN', 'Sentinel-1/2'],
    category: 'ML & CV',
    links: [
      { label: 'Repo', url: 'https://github.com/VivanRajath/SARtoEO' },
      { label: 'Model Weights', url: 'https://huggingface.co/VivanRajath/SAR2EO' },
    ],
  },
  {
    id: 'blog-automation',
    title: 'Blog Automation Pipeline',
    tagline: 'From SEO research to 40+ sites',
    description:
      'An LLM-driven pipeline covering SEO research, keyword generation, writing and publishing to 40+ websites through social media APIs and Playwright. It cut a half-day workflow to 30-40 minutes and won the Progress Innovation Award.',
    technologies: ['Playwright', 'Python', 'Social Media APIs', 'Automation'],
    category: 'AI Agents',
    links: [],
  },
  {
    id: 'object-sorting',
    title: 'Object Sorting System (ML + Edge)',
    description:
      'Real-time automated component sorting using SSD MobileNet V2 FPN 320 deployed on an ESP32 microcontroller. Published in a SCOPUS-indexed journal (GRENZE International, Vol-10).',
    technologies: ['TensorFlow', 'SSD MobileNet V2', 'ESP32', 'Edge ML'],
    category: 'ML & CV',
    links: [
      {
        label: 'Paper',
        url: 'https://thegrenze.com/pages/servej.php?fn=712.pdf&name=Multiple%20Electronic%20Components%20Sorting%20andDeployment%20on%20Edge%20Device%20using%20SSD%20Mobile%20Net%20V2FPN%20320%20Lite%20in%20Machine%20Learning&id=3445&association=GRENZE&journal=GIJET&year=2024&volume=10&issue=2',
      },
    ],
  },
  {
    id: 'ontology-kg',
    title: 'Ontology-Based Knowledge Graph System',
    description:
      'Processes PDF, DOCX and TXT documents, uses a Hugging Face NLP model to generate an ontology, and visualizes the resulting entity relationships through an interactive React interface.',
    technologies: ['React', 'Hugging Face', 'Knowledge Graphs', 'NLP'],
    category: 'RAG & LLM',
    links: [{ label: 'Repo', url: 'https://github.com/VivanRajath/Knowledge-Graph-Builder' }],
  },
  {
    id: 'chayachitra',
    title: 'ChayaChitra',
    tagline: 'Image Generation Bot',
    description:
      'A Telegram bot that uses the Hugging Face Diffusers library to generate images from a text prompt, served through a lightweight Colab-hosted inference pipeline.',
    technologies: ['Hugging Face', 'Diffusers', 'Python', 'Telegram API'],
    category: 'ML & CV',
    links: [
      { label: 'Try Bot', url: 'https://t.me/ChayaChitra_bot' },
      {
        label: 'Write-up',
        url: 'https://www.notion.so/Chayachitra-Bot-AI-Powered-Image-Generation-26a952ee80e8803db05bd61a5694ee96',
      },
    ],
  },
  {
    id: 'asl',
    title: 'ASL Detection with MediaPipe',
    description:
      'American Sign Language detection combining MediaPipe hand landmarks with a Random Forest classifier for real-time gesture recognition.',
    technologies: ['Machine Learning', 'MediaPipe', 'NumPy', 'Random Forest'],
    category: 'ML & CV',
    links: [
      { label: 'Repo', url: 'https://github.com/VivanRajath/ASL' },
      {
        label: 'Write-up',
        url: 'https://www.notion.so/ASL-Detection-System-269952ee80e880568b47cc3d91ef490e',
      },
    ],
  },
  {
    id: 'sar-denoise',
    title: 'SAR Image Denoising',
    description:
      'Processed raw grayscale Synthetic Aperture Radar imagery, applying three classical noise-reduction techniques and comparing their effect on speckle.',
    technologies: ['SAR', 'Python', 'Image Processing'],
    category: 'SAR Research',
    imageUrl: SAR1,
    links: [
      {
        label: 'Write-up',
        url: 'https://www.linkedin.com/posts/vivan-rajath-178a6a348_sar-imageprocessing-remotesensing-activity-7342825529084985345-Excr',
      },
      {
        label: 'Notebook',
        url: 'https://colab.research.google.com/drive/12gtgqFcVh8IcfO5lppPxSLDYlcgDoAEt?usp=sharing',
      },
    ],
  },
  {
    id: 'sar-agri',
    title: 'Speckle Filtering on Agricultural Terrain',
    description:
      'Evaluated speckle-noise reduction filters on Sentinel-1 SAR data over agricultural grasslands, terrain that is highly sensitive to speckle distortion.',
    technologies: ['SAR', 'Sentinel-1', 'Lee Filter'],
    category: 'SAR Research',
    imageUrl: Agri,
    links: [
      {
        label: 'Write-up',
        url: 'https://www.linkedin.com/posts/vivan-rajath-178a6a348_sar-sentinel1-imageprocessing-activity-7343305209835630596-h0ud',
      },
      {
        label: 'Notebook',
        url: 'https://colab.research.google.com/drive/1H_8QzKKylfzevOfjtkSMmvVCk5JIrI_H?usp=sharing',
      },
    ],
  },
  {
    id: 'sar-speckle',
    title: 'Speckle Noise Simulation',
    description:
      'Simulated speckle noise on a grayscale SAR image to visualize its impact and demonstrate how filtering recovers structure.',
    technologies: ['SAR', 'Python', 'Image Processing'],
    category: 'SAR Research',
    links: [
      {
        label: 'Write-up',
        url: 'https://www.linkedin.com/posts/vivan-rajath-178a6a348_specklenoise-sar-remotesensing-activity-7344451771831906306-l2R1',
      },
      {
        label: 'Notebook',
        url: 'https://colab.research.google.com/drive/1S6L4nV9hH36FKAWAnX2iM-iMwFIgNt8l?usp=sharing',
      },
    ],
  },
  {
    id: 'sar-autoencoder',
    title: 'CNN Autoencoder vs. Classical SAR Filters',
    description:
      'Compared a CNN-based autoencoder against an SRAD-style filter for SAR image denoising to measure where learned models outperform traditional approaches.',
    technologies: ['SAR', 'CNN Autoencoder', 'Deep Learning'],
    category: 'SAR Research',
    imageUrl: ML,
    links: [
      {
        label: 'Write-up',
        url: 'https://www.linkedin.com/posts/vivan-rajath-178a6a348_sar-specklenoise-remotesensing-activity-7345443500412289025-1cSP',
      },
      {
        label: 'Notebook',
        url: 'https://colab.research.google.com/drive/1f1KHuTVKRxN6',
      },
    ],
  },
  {
    id: 'piezo',
    title: 'Piezo Power Generation System',
    description:
      'Hardware prototype harvesting energy from footstep pressure using an array of piezoelectric sensors, with a full circuit and storage stage.',
    technologies: ['Arduino', 'Embedded C', 'Hardware'],
    category: 'Embedded',
    links: [
      {
        label: 'Overview',
        url: 'https://www.notion.so/Foot-Step-Power-Generation-System-Project-Overview-1ea952ee80e8800fafdfcb78d5416e74',
      },
      {
        label: 'Report',
        url: 'https://drive.google.com/file/d/1awDH5yHnw7pSIvrU_fU7alMNhgMaZD6Q/view?usp=drive_link',
      },
    ],
  },
];

export const skillGroups = [
  {
    label: 'LLM and agent systems',
    items: ['Multi-agent orchestration', 'Tool calling', 'Structured outputs', 'RAG', 'Guardrails', 'Model routing', 'Token budgeting', 'GitAgent/OpenGAP', 'Lyzr ADK', 'Anthropic', 'OpenAI', 'Gemini', 'Groq', 'OpenRouter', 'xAI', 'Ollama'],
  },
  { label: 'Languages', items: ['Python', 'Go', 'TypeScript', 'JavaScript', 'SQL'] },
  {
    label: 'Backend and APIs',
    items: ['Django', 'FastAPI', 'Node.js', 'REST APIs', 'WebSockets', 'Server-Sent Events', 'OAuth', 'Webhooks', 'Playwright'],
  },
  { label: 'Frontend', items: ['React', 'Next.js', 'Monaco Editor', 'xterm.js', 'HTML', 'CSS'] },
  {
    label: 'Databases and vector stores',
    items: ['PostgreSQL', 'SQLite', 'MongoDB', 'FAISS', 'Chroma DB'],
  },
  {
    label: 'DevOps and infrastructure',
    items: ['Docker', 'Linux', 'Git', 'GitHub Actions', 'Cloudflare Tunnel'],
  },
  {
    label: 'Machine learning',
    items: ['PyTorch', 'Hugging Face', 'TensorFlow', 'Pix2Pix', 'SSD MobileNet'],
  },
];

export const experience = [
  {
    date: 'Jun 2025 - Present',
    title: 'Associate Developer',
    place: 'Lens and Layers',
    points: [
      'Sole engineer on an ERP and inventory system (Django, PostgreSQL) for a garments company, from database models to deployment. It replaced pen, paper and Excel, and is in daily use across all 5 distribution sectors.',
      'The system tracks fabric from vendor purchase, to the centimetre, through to dispatch. It records ₹1 crore+ in purchases and supports E-Way Bill compliance.',
      'Added QR scanning so staff update stock from their phones. It runs on the company LAN, so core stock functions work without internet.',
      'Built SankhyaArtha, an offline point-of-sale app for Windows with automatic WhatsApp bill delivery, in use at 3 retail shops.',
      'Building an LLM-driven pipeline for SEO research, keyword generation and publishing.',
      'Deliver client websites through Cloudflare Tunnel with weekly security audits, and advise the business on AI and technology.',
    ],
  },
  {
    date: 'Feb 2025 - Jun 2025',
    title: 'Freelance Developer',
    place: 'Career break',
    points: ['Took on independent freelance development work.'],
  },
  {
    date: 'Sep 2024 - Feb 2025',
    title: 'Intern',
    place: 'Siva Complete Solutions Pvt Ltd, Bengaluru',
    points: [
      'Built an LLM-driven blog pipeline that publishes to 40+ websites, cutting a half-day workflow to 30-40 minutes. It won the company\'s Progress Innovation Award.',
      'Created and scaled an internal automation tool that replaced recurring manual work across the team.',
      'Scaled DocServe, an appointment booking app, to 200+ users.',
    ],
  },
];

export const education = [
  {
    date: '2020 - 2024',
    title: 'Bachelors in Electronics and Communication Engineering',
    place: 'East West College of Engineering, Bengaluru',
  },
];

export const openSource = [
  {
    title: 'GitClaw: command injection fix and cross-platform build script',
    link: 'https://github.com/open-gitagent/gitagent/pull/19',
    text: 'Lyzr open-gitagent, pull request 19, under review',
  },
  {
    title: 'Clawless: multi-terminal UI with split panes',
    link: 'https://github.com/open-gitagent/clawless/pull/6',
    text: 'Lyzr open-gitagent, pull request 6, under review',
  },
];

export const publications = [
  {
    id: 1,
    title: 'Multiple Electronic Components Sorting and Deployment on Edge Device using SSD Mobile Net V2 FPN 320 Lite in Machine Learning',
    venue: 'Grenze International Journal of Engineering & Technology, Vol. 10, No. 2, pp. 5869-5877. Scopus-indexed. Co-author, 5th of 5',
    year: 2024,
    link: 'https://thegrenze.com/pages/servej.php?fn=712.pdf&name=Multiple%20Electronic%20Components%20Sorting%20andDeployment%20on%20Edge%20Device%20using%20SSD%20Mobile%20Net%20V2FPN%20320%20Lite%20in%20Machine%20Learning&id=3445&association=GRENZE&journal=GIJET&year=2024&volume=10&issue=2'
  },
  {
    id: 2,
    title: 'Hybrid Quantum-Classical Error Correction: Optimizing Quantum Error Correction Codes using Machine Learning',
    venue: 'Preprint / Blog',
    year: 2025,
    link: 'https://drive.google.com/file/d/1a4z9cfoB4tG7lpGmyJExNpJQ-iDfymsn/view?usp=drive_link'
  }
];

export const awards = [
  {
    title: '4th place, AI x Spacetech Hackathon',
    text: 'Trained a Pix2Pix GAN to convert SAR satellite imagery into optical images.',
  },
  { title: 'Neo4j Best Use Case Award', text: 'Hackathon award.' },
  { title: 'Top 5 finalist', text: 'Product Folks x Scaler Hackathon.' },
  { title: 'Top 10 finalist', text: 'GDG Road to DevFest, Open Source Edition.' },
  {
    title: 'Progress Innovation Award',
    text: 'Siva Complete Solutions, for the blog automation pipeline.',
  },
];

// Finds a project by id, with or without ".md", or by a former name.
export function findProject(name) {
  const id = name.toLowerCase().replace(/\.md$/, '');
  return projects.find((p) => p.id === id || p.aliases?.includes(id));
}

export const realLinks = (links = []) => links.filter((l) => l.url && l.url !== '#');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "tech:go" matches the stack only, as a whole word. Anything else matches word
// starts across the name, tagline, description, category and stack.
export function matchesQuery(project, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (q.startsWith('tech:')) {
    const tech = q.slice(5).trim();
    if (!tech) return true;
    const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(tech)}($|[^a-z0-9])`);
    return project.technologies.some((t) => re.test(t.toLowerCase()));
  }
  const text = [
    project.id,
    project.title,
    project.tagline,
    project.description,
    project.category,
    ...(project.points || []),
    ...(project.aliases || []),
    ...project.technologies,
  ]
    .join(' ')
    .toLowerCase();
  return q
    .split(/\s+/)
    .every((word) => new RegExp(`(^|[^a-z0-9])${escapeRegex(word)}`).test(text));
}
