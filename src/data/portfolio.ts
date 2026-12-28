import type { PortfolioData, ProjectCategory } from '../types/portfolio';

export type {
  ContactConfig,
  CredentialItem,
  EditableProjectCategory,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProfileData,
  ProjectCategory,
  ProjectItem,
  SkillGroup,
} from '../types/portfolio';

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  profile: {
    name: 'Shajina Sulthana K.',
    monogram: 'SS',
    headline: 'Building Intelligent Solutions Through AI & Technology.',
    subtitle:
      'An aspiring AI/ML Engineer passionate about developing intelligent applications, solving real-world problems, and creating impactful technology.',
    roleLine: 'Aspiring AI/ML Engineer & Software Developer',
    location: 'Tamil Nadu, India',
    college: 'IFET College of Engineering',
    degree: 'B.Tech Artificial Intelligence and Machine Learning',
    academicYear: 'Final-Year Undergraduate',
    cgpa: '8.90 / 10',
    portraitImage: '/src/assets/images/shajina_portrait_obsidian_1798469399023.jpg',
    portraitAlt: 'Corporate studio portrait of Shajina Sulthana K. on an obsidian black backdrop',
    portraitCaption: '',
    aboutSummary:
      'Transforming ideas in AI, embedded systems, and web development into practical technology.',
    careerInterests: [
      'AI/ML Engineer',
      'Software Engineer',
      'AI Application Developer',
      'Full Stack Developer',
    ],
    aboutParagraphs: [
      'I am a final-year B.Tech Artificial Intelligence and Machine Learning student at IFET College of Engineering, Tamil Nadu, India. My work sits at the intersection of intelligent systems, embedded sensing, and modern software development.',
      'Driven by curiosity and practical problem-solving, I enjoy transforming ideas into useful technology solutions—whether designing offline edge-AI screening tools for low-connectivity communities, exploring image recognition in healthcare, or building web applications grounded in machine learning.',
      'I am focused on growing as an AI/ML Engineer and Software Developer, strengthening my foundations across Python, full-stack web technologies, data analytics, and IoT while contributing to thoughtful, real-world engineering.',
    ],
  },
  contact: {
    email: 'sshajinkareem@gmail.com',
    phone: '',
    linkedinUrl: 'https://www.linkedin.com/in/shajina-sulthana-870109291/',
    githubUrl: 'https://github.com/shajina-sulthana',
    formEndpoint:
      typeof import.meta !== 'undefined' && import.meta.env?.VITE_CONTACT_ENDPOINT
        ? String(import.meta.env.VITE_CONTACT_ENDPOINT)
        : '',
    heading: "Let's build something thoughtful.",
    intro:
      'Open to conversations around AI/ML engineering opportunities, software development roles, internships, and collaborative technical projects.',
  },
  resume: {
    url: '',
    fileName: '',
    storagePath: '',
  },
  membership: {
    organization: 'IEEE',
    category: 'Student Member',
    memberName: 'SHAJINA SULTHANA K',
    memberId: '102197118',
    section: 'Madras Section',
    institution: 'IFET College of Engineering',
    validity: '31 December 2026',
  },
  skillGroups: [
    {
      id: 'programming',
      index: '01',
      title: 'Programming',
      items: ['Python', 'SQL (Basic)'],
    },
    {
      id: 'development',
      index: '02',
      title: 'Development',
      items: ['HTML', 'CSS', 'JavaScript', 'Full Stack Web Development'],
    },
    {
      id: 'tools',
      index: '03',
      title: 'Tools & Technologies',
      items: ['Git', 'GitHub', 'Arduino IDE', 'Microsoft Excel', 'MS Word'],
    },
    {
      id: 'core',
      index: '04',
      title: 'Core Areas',
      items: [
        'Artificial Intelligence',
        'Machine Learning',
        'Data Analytics',
        'IoT',
        'Software Development',
      ],
    },
  ],
  projects: [
    {
      id: 'smart-health-triage',
      index: '01',
      title: 'Offline Multilingual AI-Based Smart Health Screening and Triage Box',
      subtitle: 'Embedded AI healthcare screening with Tamil & English voice guidance',
      description:
        'An offline AI-assisted healthcare screening system designed to support preliminary health assessment in rural and low-connectivity environments. It uses sensors and an embedded AI model to estimate health risk levels and provide multilingual voice guidance in Tamil and English.',
      technologies: [
        'ESP32',
        'Tiny MLP',
        'MAX30102',
        'MLX90614',
        'Arduino C++',
        'Embedded AI',
      ],
      categories: ['ai-ml', 'iot'],
      image: '/src/assets/images/project_health_triage_1798460680801.jpg',
      imageAlt:
        'Matte-black and brushed champagne embedded medical triage box enclosure photographed on dark basalt stone',
      githubUrl: '[GITHUB REPO URL — SMART HEALTH TRIAGE BOX]',
      isFeatured: true,
      domainLabel: 'Embedded AI · Healthcare Systems',
    },
    {
      id: 'blood-cancer-detection',
      index: '02',
      title: 'Blood Cancer Detection Using Image Recognition',
      subtitle: 'Exploratory medical image analysis for screening workflows',
      description:
        'An AI/ML-based image recognition project designed to explore blood cancer screening through image analysis.',
      technologies: ['Image Recognition', 'Artificial Intelligence', 'Machine Learning'],
      categories: ['ai-ml'],
      image: '/src/assets/images/project_blood_cancer_1798460681818.jpg',
      imageAlt:
        'Translucent microscopic glass slides and delicate cellular patterns illuminated in champagne gold darkfield lighting',
      githubUrl: '[GITHUB REPO URL — BLOOD CANCER DETECTION]',
      domainLabel: 'Computer Vision · Healthcare AI',
    },
    {
      id: 'smart-co2-monitoring',
      index: '03',
      title: 'Smart CO2 Monitoring and Occupancy Estimator',
      subtitle: 'Environmental sensing and indoor occupancy estimation',
      description:
        'An IoT-based project focused on monitoring environmental conditions and estimating occupancy.',
      technologies: ['IoT', 'Environmental Sensing', 'Occupancy Estimation'],
      categories: ['iot'],
      image: '/src/assets/images/project_co2_monitoring_1798460679448.jpg',
      imageAlt:
        'Minimalist matte charcoal and brushed brass environmental wall sensor mounted on a dark slate architectural wall',
      githubUrl: '[GITHUB REPO URL — SMART CO2 MONITORING]',
      domainLabel: 'Internet of Things · Sensing',
    },
    {
      id: 'spam-sms-detection',
      index: '04',
      title: 'Spam SMS Detection Web Application',
      subtitle: 'Machine learning classification delivered through the browser',
      description:
        'A web-based application that identifies potentially spam SMS messages using machine learning concepts.',
      technologies: ['Machine Learning', 'Web Application', 'Classification'],
      categories: ['ai-ml', 'web'],
      image: '/src/assets/images/project_spam_sms_1798460683816.jpg',
      imageAlt:
        'Matte obsidian smartphone on dark charcoal marble beside fine brushed champagne geometric lines',
      githubUrl: '[GITHUB REPO URL — SPAM SMS DETECTION]',
      domainLabel: 'Applied ML · Web Application',
    },
  ],
  experience: [
    {
      id: 'macx-technology',
      organization: 'Macx Technology',
      role: 'Web Development Internship',
      type: 'Practical Internship Experience',
      period: '',
      summary:
        'Practical internship experience focused on web development at Macx Technology.',
      note: '',
    },
  ],
  education: [
    {
      id: 'ifet-btech',
      degree: 'B.Tech Artificial Intelligence and Machine Learning',
      institution: 'IFET College of Engineering',
      location: 'Tamil Nadu, India',
      stage: 'Final Year',
      cgpa: '8.90 / 10',
      graduationYear: '',
      details: '',
    },
  ],
  credentials: [
    {
      id: 'technopan-25',
      entryType: 'certification',
      category: 'Technical Symposium Participation',
      title: "Technopan'25 – National Level Technical Symposium",
      issuer: 'IFET College of Engineering',
      description:
        'Attended a National Level Technical Symposium conducted at IFET College of Engineering.',
      placeholderNote: '',
      date: '',
      certificateNumber: '',
    },
    {
      id: 'coderz-full-stack',
      entryType: 'certification',
      category: 'Technical Course Completion',
      title: 'Full Stack Web Development',
      issuer: 'Coderz Academy',
      description:
        'Successfully completed a Full Stack Web Development course at Coderz Academy.',
      placeholderNote: '',
      date: '',
      certificateNumber: '',
    },
    {
      id: 'invendo-ai-iv',
      entryType: 'certification',
      category: 'Industrial Visit',
      title: 'Certificate of Industrial Visit',
      issuer: 'Invendo AI Solutions Pvt. Ltd., Kochi',
      description:
        'Participated in an industrial visit to Invendo AI Solutions Pvt. Ltd., Kochi.',
      placeholderNote: '',
      date: '',
      certificateNumber: '',
    },
    {
      id: 'vels-paper-presentation',
      entryType: 'certification',
      category: 'Paper Presentation Participation',
      title: 'Certificate of Participation – Paper Presentation',
      issuer: 'VELS',
      description:
        'Participated in a paper presentation event conducted at VELS.',
      placeholderNote: '',
      date: '',
      certificateNumber: '',
    },
    {
      id: 'drone-workshop-pec',
      entryType: 'certification',
      category: 'Technical Workshop Participation',
      title: 'Build and Fly Your Own Drone',
      issuer: 'Atal Incubation Center – PEC Foundation',
      description:
        'Participated in a workshop on "Build and Fly Your Own Drone".',
      placeholderNote: '',
      date: '',
      certificateNumber: '',
    },
    {
      id: 'internship-studio-cit',
      entryType: 'certification',
      category: 'Internship / Assessment Participation',
      title: 'Internship Studio – Common Internship Test',
      issuer: '',
      description:
        'Participated in the Internship Studio in the Common Internship Test.',
      placeholderNote: '',
      date: '',
      certificateNumber: 'CTT-P-431458',
    },
    {
      id: 'poster-presentation-second-prize',
      entryType: 'achievement',
      category: 'Academic Achievement / Award',
      title: 'Certificate of Appreciation – Poster Presentation',
      issuer: 'IFET College of Engineering',
      description:
        'Secured Second Prize in a Poster Presentation at IFET College of Engineering.',
      placeholderNote: '',
      date: '',
      certificateNumber: '',
    },
  ],
  marqueeItems: [
    'Artificial Intelligence',
    'Machine Learning',
    'Embedded AI Systems',
    'Full Stack Development',
    'Data Analytics',
    'Internet of Things',
    'Software Engineering',
  ],
  footerNote: 'Designed & Built by Shajina Sulthana K.',
};

export const PROJECT_FILTERS: { id: ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'ai-ml', label: 'AI & ML' },
  { id: 'iot', label: 'Embedded & IoT' },
  { id: 'web', label: 'Web Applications' },
];

export const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Credentials', href: '#credentials' },
] as const;

export const PROFILE = DEFAULT_PORTFOLIO_DATA.profile;
export const CONTACT = DEFAULT_PORTFOLIO_DATA.contact;
export const SKILL_GROUPS = DEFAULT_PORTFOLIO_DATA.skillGroups;
export const PROJECTS = DEFAULT_PORTFOLIO_DATA.projects;
export const EXPERIENCE_ITEMS = DEFAULT_PORTFOLIO_DATA.experience;
export const EDUCATION_ITEMS = DEFAULT_PORTFOLIO_DATA.education;
export const CREDENTIAL_PLACEHOLDERS = DEFAULT_PORTFOLIO_DATA.credentials;
