// Skills, awards and public profiles, shared by every view mode.

export type SkillCategory = 'genai' | 'mlai' | 'cloud' | 'data' | 'frameworks' | 'soft';

export interface Skill {
  name: string;
  level: number;
  category: SkillCategory;
}

export const skillCategories: { id: SkillCategory; label: string; icon: string; count: number }[] = [
  { id: 'genai', label: 'GenAI & LLMs', icon: '🤖', count: 10 },
  { id: 'mlai', label: 'ML & AI', icon: '🧠', count: 9 },
  { id: 'cloud', label: 'Cloud & Infra', icon: '☁️', count: 9 },
  { id: 'data', label: 'Data & DB', icon: '💾', count: 8 },
  { id: 'frameworks', label: 'Frameworks', icon: '⚙️', count: 9 },
  { id: 'soft', label: 'Leadership', icon: '👥', count: 8 },
];

export const allSkills: Skill[] = [
  // GenAI & LLMs
  { name: 'Multi-Agent Systems', level: 5, category: 'genai' },
  { name: 'Agentic AI Development', level: 5, category: 'genai' },
  { name: 'RAG Pipelines', level: 5, category: 'genai' },
  { name: 'LLM Guardrails', level: 5, category: 'genai' },
  { name: 'Prompt Engineering', level: 5, category: 'genai' },
  { name: 'MCP (Model Context Protocol)', level: 5, category: 'genai' },
  { name: 'Agent Ops', level: 4, category: 'genai' },
  { name: 'Physical AI', level: 4, category: 'genai' },
  { name: 'Fine-tuning', level: 4, category: 'genai' },
  { name: 'OPEV Loop Architecture', level: 5, category: 'genai' },
  // ML & AI
  { name: 'Deep Learning', level: 5, category: 'mlai' },
  { name: 'Transfer Learning', level: 5, category: 'mlai' },
  { name: 'Computer Vision', level: 4, category: 'mlai' },
  { name: 'NLP', level: 4, category: 'mlai' },
  { name: 'Scikit-Learn', level: 5, category: 'mlai' },
  { name: 'PyTorch', level: 4, category: 'mlai' },
  { name: 'TensorFlow/Keras', level: 4, category: 'mlai' },
  { name: 'Imitation Learning', level: 4, category: 'mlai' },
  { name: 'Policy Training', level: 4, category: 'mlai' },
  // Cloud & Infrastructure
  { name: 'Azure OpenAI', level: 5, category: 'cloud' },
  { name: 'Azure AI Studio', level: 5, category: 'cloud' },
  { name: 'Azure AI Search', level: 5, category: 'cloud' },
  { name: 'AWS Bedrock', level: 3, category: 'cloud' },
  { name: 'NVIDIA DGX', level: 4, category: 'cloud' },
  { name: 'NVIDIA Isaac Sim', level: 3, category: 'cloud' },
  { name: 'Kubernetes', level: 3, category: 'cloud' },
  { name: 'Docker', level: 4, category: 'cloud' },
  { name: 'Azure Databricks', level: 4, category: 'cloud' },
  // Data & Databases
  { name: 'PySpark', level: 4, category: 'data' },
  { name: 'Vector Databases', level: 4, category: 'data' },
  { name: 'Neo4J (Knowledge Graphs)', level: 3, category: 'data' },
  { name: 'PostgreSQL', level: 4, category: 'data' },
  { name: 'SQL', level: 5, category: 'data' },
  { name: 'Pandas/NumPy', level: 5, category: 'data' },
  { name: 'Redis', level: 4, category: 'data' },
  { name: 'RabbitMQ / Azure Service Bus', level: 4, category: 'data' },
  // Frameworks & Tools
  { name: 'LangChain', level: 5, category: 'frameworks' },
  { name: 'LangGraph', level: 5, category: 'frameworks' },
  { name: 'FastAPI', level: 5, category: 'frameworks' },
  { name: 'React', level: 4, category: 'frameworks' },
  { name: 'Streamlit/Gradio', level: 4, category: 'frameworks' },
  { name: 'Python', level: 5, category: 'frameworks' },
  { name: 'Git/GitHub', level: 5, category: 'frameworks' },
  { name: 'LeRobot (Hugging Face)', level: 4, category: 'frameworks' },
  { name: 'MLflow', level: 4, category: 'frameworks' },
  // Soft Skills
  { name: 'Team Leadership', level: 4, category: 'soft' },
  { name: 'Stakeholder Management', level: 4, category: 'soft' },
  { name: 'Technical Writing', level: 5, category: 'soft' },
  { name: 'System Design', level: 4, category: 'soft' },
  { name: 'Agile/Scrum', level: 4, category: 'soft' },
  { name: 'Production Deployment', level: 5, category: 'soft' },
  { name: 'Cross-functional Coordination', level: 5, category: 'soft' },
  { name: 'Training & Enablement', level: 5, category: 'soft' },
];

export const awards = [
  { company: "Deloitte", title: "Applause Award, October 2026", desc: "Recognition for a GenAI session delivered to 1,000+ practitioners.", icon: "👏" },
  { company: "Deloitte", title: "Agentic AI Hackathon: Top 20", desc: "Top 20 prototypes of about 1,000 teams in the Ascend Agentic Harness Hackathon.", icon: "🚀" },
  { company: "Deloitte", title: "Applause Award 2026", desc: "Deloitte recognition for exceptional client impact.", icon: "👏" },
  { company: "Deloitte", title: "Outstanding Performance Award 2025", desc: "Top performer designation for GenAI contributions.", icon: "🏆" },
  { company: "Deloitte", title: "Best Performer Award 2025", desc: "Recognized for outstanding delivery and impact.", icon: "🥇" },
  { company: "Deloitte", title: "Consultant-Level Bangalore Hackathon", desc: "1st Prize (team) for innovative AI solution.", icon: "🏅" },
  { company: "Tredence Inc.", title: "Pat on the Back Award", desc: "Recognition for excellence in Catalog Normalization automation.", icon: "🎖️" },
];

export const profiles = [
  { platform: "LinkedIn", followers: "1,900+", metric: "Followers", href: "https://linkedin.com/in/chiranjeev-kumar-07071997", color: "text-blue-700 dark:text-blue-400" },
  { platform: "Kaggle", followers: "Top 0.5%", metric: "Rank (1029/225K)", href: "https://kaggle.com/chiranjeevbit", color: "text-cyan-700 dark:text-cyan-400" },
  { platform: "GitHub", followers: "Open Source", metric: "Projects & Contributions", href: "https://github.com/chiranjeevbitm", color: "text-slate-900 dark:text-white" },
  { platform: "LinkedIn Articles", followers: "3.5K+", metric: "Total Impressions", href: "https://linkedin.com/in/chiranjeev-kumar-07071997", color: "text-blue-700 dark:text-blue-400" },
];
