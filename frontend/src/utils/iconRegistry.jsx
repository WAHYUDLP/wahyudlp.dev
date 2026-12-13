import {
  FaReact, FaJs, FaHtml5, FaCss3Alt, FaGitAlt, FaGithub,
  FaJava, FaPython, FaPhp, FaLinux, FaDocker, FaAndroid,
  FaDatabase, FaServer, FaTerminal, FaNetworkWired, FaFigma, FaCode, FaVuejs,
} from 'react-icons/fa';
import {
  SiTailwindcss, SiKotlin, SiCplusplus, SiMysql, SiLaravel, SiPostgresql,
  SiTypescript, SiNextdotjs, SiNodedotjs, SiFastapi, SiPytorch, SiTensorflow,
  SiOpencv, SiNginx, SiRedis, SiMongodb, SiFirebase, SiKubernetes, SiFlutter, SiVite,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';

// eslint-disable-next-line react-refresh/only-export-components
export const ICON_OPTIONS = [
  { key: 'react', label: 'React', component: FaReact, color: 'text-sky-500' },
  { key: 'laravel', label: 'Laravel', component: SiLaravel, color: 'text-red-500' },
  { key: 'tailwind', label: 'Tailwind CSS', component: SiTailwindcss, color: 'text-cyan-500' },
  { key: 'javascript', label: 'JavaScript', component: FaJs, color: 'text-amber-500' },
  { key: 'typescript', label: 'TypeScript', component: SiTypescript, color: 'text-blue-600' },
  { key: 'nextjs', label: 'Next.js', component: SiNextdotjs, color: 'text-zinc-900 dark:text-zinc-100' },
  { key: 'vue', label: 'Vue.js', component: FaVuejs, color: 'text-emerald-500' },
  { key: 'nodejs', label: 'Node.js', component: SiNodedotjs, color: 'text-green-600' },
  { key: 'vite', label: 'Vite', component: SiVite, color: 'text-violet-500' },
  { key: 'html5', label: 'HTML5', component: FaHtml5, color: 'text-orange-500' },
  { key: 'css3', label: 'CSS3', component: FaCss3Alt, color: 'text-blue-500' },
  { key: 'php', label: 'PHP', component: FaPhp, color: 'text-indigo-500' },
  { key: 'python', label: 'Python', component: FaPython, color: 'text-blue-500' },
  { key: 'fastapi', label: 'FastAPI', component: SiFastapi, color: 'text-teal-500' },
  { key: 'pytorch', label: 'PyTorch', component: SiPytorch, color: 'text-orange-600' },
  { key: 'tensorflow', label: 'TensorFlow', component: SiTensorflow, color: 'text-amber-600' },
  { key: 'opencv', label: 'OpenCV', component: SiOpencv, color: 'text-emerald-600' },
  { key: 'cpp', label: 'C++', component: SiCplusplus, color: 'text-blue-600' },
  { key: 'java', label: 'Java', component: FaJava, color: 'text-red-500' },
  { key: 'kotlin', label: 'Kotlin', component: SiKotlin, color: 'text-purple-500' },
  { key: 'android', label: 'Android / Compose', component: FaAndroid, color: 'text-emerald-500' },
  { key: 'flutter', label: 'Flutter', component: SiFlutter, color: 'text-sky-500' },
  { key: 'linux', label: 'Linux', component: FaLinux, color: 'text-zinc-800 dark:text-zinc-200' },
  { key: 'docker', label: 'Docker', component: FaDocker, color: 'text-sky-500' },
  { key: 'kubernetes', label: 'Kubernetes', component: SiKubernetes, color: 'text-blue-600' },
  { key: 'nginx', label: 'Nginx', component: SiNginx, color: 'text-emerald-600' },
  { key: 'server', label: 'Server / K3s', component: FaServer, color: 'text-blue-500' },
  { key: 'network', label: 'Network / 5G', component: FaNetworkWired, color: 'text-sky-500' },
  { key: 'terminal', label: 'Bash / CLI', component: FaTerminal, color: 'text-zinc-700 dark:text-zinc-300' },
  { key: 'git', label: 'Git', component: FaGitAlt, color: 'text-orange-600' },
  { key: 'github', label: 'GitHub', component: FaGithub, color: 'text-zinc-900 dark:text-zinc-100' },
  { key: 'mysql', label: 'MySQL / SQL', component: SiMysql, color: 'text-blue-600' },
  { key: 'postgres', label: 'PostgreSQL', component: SiPostgresql, color: 'text-sky-600' },
  { key: 'mongodb', label: 'MongoDB', component: SiMongodb, color: 'text-emerald-600' },
  { key: 'redis', label: 'Redis', component: SiRedis, color: 'text-red-600' },
  { key: 'firebase', label: 'Firebase', component: SiFirebase, color: 'text-amber-500' },
  { key: 'database', label: 'Database', component: FaDatabase, color: 'text-rose-500' },
  { key: 'vscode', label: 'VS Code', component: VscVscode, color: 'text-blue-500' },
  { key: 'figma', label: 'Figma', component: FaFigma, color: 'text-pink-500' },
  { key: 'code', label: 'Generic Tech', component: FaCode, color: 'text-zinc-600 dark:text-zinc-300' },
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map((item) => [item.key, item]));

export function SkillIcon({ iconKey, className = 'w-5 h-5', colored = true }) {
  const entry = ICON_MAP[iconKey] || ICON_MAP.code;
  const Icon = entry.component;
  return <Icon className={`${className} ${colored ? entry.color : ''}`} aria-hidden="true" />;
}
