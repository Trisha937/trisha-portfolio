export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  score: string;
  highlight?: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  type: string;
  bullets: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  year: string;
  category: string;
  accent: 'cyan' | 'violet' | 'rose';
  stack: string[];
  summary: string;
  bullets: string[];
  metrics?: string[];
  githubUrl?: string;
  imageUrl?: string;
}

export interface AchievementItem {
  title: string;
  event: string;
  badge: string;
  description: string;
  certificateUrl?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const RESUME_DATA = {
  name: 'Trisha',
  initials: 'T.',
  tagline: 'Gen-AI & Prompt Engineering • Full-Stack & NLP Builder',
  location: 'New Delhi, India',
  phone: '+91-9650308288',
  email: 'trishaaa444@gmail.com',
  github: 'https://github.com/Trisha937',
  githubHandle: 'github.com/Trisha937',
  linkedin: 'https://linkedin.com/in/trisha-4aa5b134a',
  linkedinHandle: 'linkedin.com/in/trisha-4aa5b134a',
  heroRoles: [
    'Gen-AI & Prompt Engineer',
    'RAG & NLP Systems Builder',
    'B.Tech IT @ IGDTUW',
    'Open-Source Advocate',
  ],
  bio: 'B.Tech Information Technology undergraduate at IGDTUW (GPA 8.59) passionate about building grounded Generative AI systems, multilingual NLP pipelines, and expressive web interfaces. National Semi-Finalist at Flipkart GRiD 8.0 and Top 25 All-India at WWT Women Only Hackathon.',
  education: [
    {
      institution: 'Indira Gandhi Delhi Technical University for Women (IGDTUW)',
      degree: 'B.Tech in Information Technology',
      period: 'Expected Graduation: 2028',
      score: 'GPA: 8.59',
      highlight: 'Undergraduate',
    },
  ] as EducationItem[],
  skills: [
    {
      category: 'AI / ML',
      items: ['NLP', 'Generative AI', 'Prompt Engineering', 'Hugging Face'],
    },
    {
      category: 'Web Development',
      items: ['HTML', 'CSS', 'Tailwind CSS', 'JavaScript', 'Streamlit', 'FastAPI'],
    },
    {
      category: 'Programming & CS',
      items: ['Python', 'C++', 'DSA', 'OOP'],
    },
    {
      category: 'Databases',
      items: ['MySQL', 'SQLite3'],
    },
    {
      category: 'Tools',
      items: ['Git', 'GitHub', 'Figma', 'Canva'],
    },
  ] as SkillGroup[],
  experience: [
    {
      role: 'Gen-AI & Prompt Engineering Intern',
      organization: 'IGDTUW',
      period: 'June 2025 – July 2025',
      type: 'Internship',
      bullets: [
        'Gained hands-on experience in Generative AI, Prompt Engineering, and NLP through practical model interaction.',
        'Applied learnings to develop ATS-focused resume generation workflows, contributing to the Resume Builder module of SnapSkill.',
      ],
    },
    {
      role: 'Campus Ambassador',
      organization: 'GirlScript Summer of Code (GSSOC) 2025',
      period: 'May 2025 – Sept 2025',
      type: 'Leadership',
      bullets: [
        'Promoted open-source culture as a Campus Ambassador, helping students overcome the fear of making their first contribution.',
      ],
    },
  ] as ExperienceItem[],
  projects: [
    {
      id: 'edufocus',
      title: 'EduFocus',
      subtitle: 'Adaptive Academic Retrieval-Augmented Generation (RAG) Assistant',
      year: '2026',
      category: 'RAG & LLM Inference',
      accent: 'cyan',
      stack: ['Python', 'Llama 3.1 (Groq API)', 'FAISS', 'Hugging Face (all-MiniLM-L6-v2)', 'Streamlit'],
      summary:
        'A fast, source-grounded academic assistant powered by Groq Llama 3.1 streaming, FAISS semantic indexing, and page-level citation tracking.',
      bullets: [
        'Developed an interactive conversational assistant with Groq API-powered fast inference and stream-based response delivery.',
        'Designed a sliding-window context buffer (3 turns / 6 messages) to maintain seamless chat history without overflowing model token limits.',
        'Implemented page-specific citation tracking within output streams to enforce source grounding and ensure transparent document retrieval.',
        'Built a modular vector retrieval pipeline using FAISS indexing and Hugging Face local embeddings for accurate semantic search.',
      ],
      metrics: ['3-Turn Sliding Buffer', 'Page-Level Citations', 'Streaming Groq Inference'],
      githubUrl: 'https://github.com/Trisha937/EduFocus',
      imageUrl: '/images/edufocus.jpg',
    },
    {
      id: 'snapskill',
      title: 'SnapSkill',
      subtitle: 'AI Resume Builder & ATS Tool',
      year: '2025',
      category: 'NLP & Career Tech',
      accent: 'violet',
      stack: ['Python', 'NLP', 'Streamlit', 'HTML', 'CSS', 'JavaScript'],
      summary:
        'An AI-powered resume crafting and ATS optimization platform engineered for keyword alignment, structural consistency, and role-tailored outputs.',
      bullets: [
        'Developed the AI-powered Resume Builder module focused on ATS-friendly resume generation.',
        'Engineered prompts to optimize keyword alignment, formatting consistency, and role-specific outputs.',
        'Collaborated on integrating the Resume Builder with ATS checking and resume enhancement workflows.',
      ],
      metrics: ['ATS Keyword Alignment', 'Prompt-Engineered', 'End-to-End Enhancement'],
      githubUrl: 'https://github.com/Trisha937/SnapSkill',
      imageUrl: '/images/snapskill.jpg',
    },
    {
      id: 'herguide',
      title: 'HerGuide',
      subtitle: 'AI Women Empowerment Portal',
      year: '2025',
      category: 'Voice AI & Social Impact',
      accent: 'rose',
      stack: ['Python', 'Streamlit', 'NLP (Hindi QnA)', 'Voice Processing', 'SQLite3'],
      summary:
        'A multilingual AI platform enabling financial scheme discovery, scam detection, and skill enablement for Indian women via Hindi voice and text.',
      bullets: [
        'Built an AI-driven platform for financial scheme discovery, scam detection, and skill enablement for Indian women.',
        'Implemented Hindi voice/text queries using speech recognition and NLP pipelines.',
        'Integrated AI-based scam message analysis using voice and text inputs.',
      ],
      metrics: ['Top 25 All-India (WWT)', 'Hindi Voice & Text QnA', 'AI Scam Detection'],
      githubUrl: 'https://github.com/Trisha937/HerGuide',
      imageUrl: '/images/herguide.jpg',
    },
  ] as ProjectItem[],
  achievements: [
    {
      title: 'Flipkart GRiD National Semi-Finalist',
      event: 'Flipkart GRiD 8.0',
      badge: 'National Semi-Finalist',
      description: 'Cleared multi-stage evaluations in the Prompt the Future track.',
      certificateUrl:
        'https://drive.google.com/file/d/1OYYM36qn6q6EY_ug78E2Olgkt5NRVgOh/view?usp=sharing',
    },
    {
      title: 'Top 25 Teams (All India)',
      event: 'WWT Women Only Hackathon 2025',
      badge: 'Top 25 Nationally',
      description: 'Built HerGuide, an AI women empowerment platform with Hindi voice QnA and scam detection.',
      certificateUrl:
        'https://drive.google.com/file/d/1IzGWfEgxO4GaVbIC70glZUZFcK-wV2Me/view?usp=sharing',
    },
    {
      title: 'Round 2 Shortlisted',
      event: 'HackIIITD, IIIT Delhi',
      badge: 'Finalist Track',
      description: 'Shortlisted for the 24-hour hackathon round at IIIT Delhi.',
      certificateUrl:
        'https://drive.google.com/file/d/1K3Z0lGr5Q4wFhpm-OOFKytegxaYQO3VO/view?usp=sharing',
    },
    {
      title: 'Top 40 Teams',
      event: 'Build with Delhi Hackathon, Microsoft Gurgaon',
      badge: 'Top 40',
      description: 'Selected among the top 40 teams at Microsoft Gurgaon.',
      certificateUrl:
        'https://drive.google.com/file/d/1dgqAIWnujmRWSYfL0_EUsMrTa7EJfQE0/view?usp=sharing',
    },
  ] as AchievementItem[],
};
