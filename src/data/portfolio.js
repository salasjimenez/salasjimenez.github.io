// ─────────────────────────────────────────────────────────────
//  TUS DATOS. Edita aquí; luego `npm run build`.
//  Textos bilingües: ['español', 'english'].
// ─────────────────────────────────────────────────────────────
export const D = {
  // Efecto de escritura: speed = milisegundos por letra (0 = instantáneo),
  // max = duración máxima en ms de una respuesta larga (para que no se haga eterna).
  // También se cambia en vivo con el comando `speed` o el panel de `theme`.
  typing: { speed: 14, max: 4000 },
  nombre: "Smith Jhonn Arthuro Pether Petherson Salas Jimenez",
  rol: [
    "Desarrollador Full Stack · Cloud & DevOps",
    "Full Stack Developer · Cloud & DevOps",
  ],
  exp: [
    "3 años de experiencia profesional",
    "3 years of professional experience",
  ],
  edu: [
    "Ingeniería de Sistemas — Universidad Autónoma del Perú (egresado, pronto bachiller)",
    "Systems Engineering — Universidad Autónoma del Perú (graduated, bachelor’s degree pending)",
  ],
  langs: [
    "Español (nativo) · English (básico/intermedio) · Português (básico)",
    "Spanish (native) · English (basic/intermediate) · Portuguese (basic)",
  ],
  lugar: "Chiclayo · Lima (San Juan de Miraflores)",
  github: "https://github.com/salasjimenez",
  email: "Jpsalasjimenez@gmail.com",
  phone: "+51 914 491 874",
  tel: "+51914491874",
  wa: "https://wa.me/51914491874",
  // Pega aquí URLs completas (o déjalas en null para ocultarlas)
  links: { linkedin: null, credly: null },

  interests: [
    ["Backend & Frontend", "Backend & Frontend"],
    ["Cloud Computing", "Cloud Computing"],
    ["DevOps", "DevOps"],
    ["Automatización", "Automation"],
    ["APIs REST", "REST APIs"],
    ["Bases de Datos", "Databases"],
    ["QA Funcional", "Functional QA"],
    ["Datos e IA", "Data & AI"],
    ["ERP", "ERP"],
    ["Soporte Técnico", "Technical Support"],
  ],

  skills: [
    [
      ["Lenguajes", "Languages"],
      "code",
      [
        "TypeScript",
        "JavaScript",
        "Python",
        "Java",
        "PHP / Laravel",
        "HTML / CSS",
        "Vue",
        "Odoo",
      ],
    ],
    [
      ["Frameworks", "Frameworks"],
      "layout",
      ["Angular", "React Native", "Vue.js", "Bootstrap"],
    ],
    [
      ["DevOps y automatización", "DevOps & automation"],
      "tool",
      [
        "Terraform",
        "Kubernetes",
        "Docker",
        "Grafana",
        "GitHub",
        "GitLab",
        "Bash",
        "PowerShell",
        "n8n",
        "Obsidian",
        "Codex",
        "Claude Code",
        "OpenCode",
        "GitHub Copilot",
      ],
    ],
    [
      ["Database y Cloud", "Database & Cloud"],
      "cloud",
      [
        "MySQL",
        "SQL",
        "PostgreSQL",
        "Firebase",
        "Supabase",
        "R Studio",
        "Google Cloud",
        "AWS",
        "Microsoft Azure",
      ],
    ],
    [
      ["Office y soporte", "Office & support"],
      "brief",
      [
        "Word",
        "Excel",
        "Canva",
        "ERP",
        "SAP",
        "CRM",
        "Tickets",
        ["Soporte técnico N1/N2", "Technical support L1/L2"],
      ],
    ],
  ],

  // wins: logros, cada uno ['texto ES','text EN']. Se muestran solo si hay.
  experience: [
    {
      r: ["Analista de Sistema TI", "Systems IT Analyst"],
      o: "Overal Peru Sac",
      d: ["May 2026 – Sep 2026", "May 2026 – Sep 2026"],
      note: null,
      wins: [],
    },
    {
      r: ["Analista de Programación", "Programming Analyst"],
      o: "Devioz",
      d: ["Feb 2025 – May 2026", "Feb 2025 – May 2026"],
      note: [
        "Antes: Practicante Pre Profesional Backend (Ene – Mar 2026), desarrollo del sistema IaFinance.",
        "Before: Pre-professional Backend Intern (Jan – Mar 2026), building the IaFinance system.",
      ],
      wins: [],
    },
    {
      r: ["Desarrollador de Sistemas Web", "Web Systems Developer"],
      o: "Freelance",
      d: ["Ago 2023 – Actualidad", "Aug 2023 – Present"],
      note: null,
      wins: [],
    },
    {
      r: [
        "Soporte Técnico y Coordinador de TI",
        "Technical Support & IT Coordinator",
      ],
      o: "RositaNet",
      d: ["Oct 2020 – Feb 2024", "Oct 2020 – Feb 2024"],
      note: null,
      wins: [],
    },
  ],

  // d: descripción ['ES','EN'] · u: demo en vivo · r: repositorio  (todos opcionales)
  // Captura: sube public/proyectos/<nombre-en-slug>.png y aparece sola.
  projects: [
    { y: "2023", n: "Sistema Empresarial ERP", d: null, u: null, r: null },
    { y: "2024", n: "Sistema MiaServicios SaaS", d: null, u: null, r: null },
    {
      y: "2025",
      n: "Software TweetSentimentPipeline",
      d: null,
      u: null,
      r: null,
    },
    { y: "2026", n: "Sistema CRM Odoo", d: null, u: null, r: null },
    { y: "2026", n: "Website L4D2 Fénix", d: null, u: null, r: null },
    { y: "2026", n: "Kiosco PWA", d: null, u: null, r: null },
    {
      y: "2026",
      n: "Landing pages QfDigitalSolutions",
      d: null,
      u: null,
      r: null,
    },
  ],

  // [nombre, año, URL de verificación (opcional: Credly, AWS, Skillshop...)]
  // Archivo: public/certificados/<nombre-en-slug>.pdf  (ver LEEME.md)
  certificates: [
    [
      "Amazon Web Services (AWS)",
      [
        ["AWS Partner: Technical Accredited – Training Badge", "2026"],
        ["AWS Partner: Generative AI Essentials – Training Badge", "2026"],
        ["Getting Started with DevOps on AWS", "2026"],
        [
          "Fundamentals of Machine Learning and Artificial Intelligence",
          "2026",
        ],
      ],
    ],
    [
      "Google Cloud / Google Digital Academy",
      [
        ["Google Cloud Computing Foundations Certificate", "2024"],
        ["Build a Secure Google Cloud Network – Skill Badge", "2024"],
        ["Implement Load Balancing on Compute Engine – Skill Badge", "2024"],
        ["Prepare Data for ML APIs on Google Cloud – Skill Badge", "2024"],
        ["Set Up an App Dev Environment on Google Cloud – Skill Badge", "2024"],
        ["Cloud Computing (Skillshop)", "2024"],
        [
          "Protege tu Negocio: Ciberseguridad en el Teletrabajo (Skillshop)",
          "2026",
        ],
      ],
    ],
    [
      "Universidad Autónoma del Perú",
      [
        [
          "Certificación Progresiva: Administrador de Redes y Comunicaciones",
          "2024",
        ],
        ["Certificación Progresiva: Java Programming", "2023"],
        [
          "Certificación Progresiva: Database Design and Programming with SQL",
          "2023",
        ],
        ["Gestión de Calidad – ISO 9001", "2022"],
        ["Data Analytics con R Studio", "2022"],
        ["Programa Intensivo en Excel y Power BI", "2022"],
      ],
    ],
  ],

  // [año, título ES, título EN, URL de verificación (opcional)]
  events: [
    [
      "2025",
      "Congreso Internacional: Gestión y Comunicación 5.0",
      "International Congress: Management and Communication 5.0",
    ],
    [
      "2025",
      "Webinar Internacional: Revolución Digital – IA generativa, agentes inteligentes y desafíos de implementación",
      "International Webinar: Digital Revolution – Generative AI, Intelligent Agents and Implementation Challenges",
    ],
    [
      "2025",
      "Congreso Internacional Smart Design: Tecnología y Creatividad en la Ingeniería y Arquitectura",
      "International Congress Smart Design: Technology and Creativity in Engineering and Architecture",
    ],
    [
      "2024",
      "Webinar: Ciberseguridad en la Era de la Inteligencia Artificial",
      "Webinar: Cybersecurity in the Age of Artificial Intelligence",
    ],
    [
      "2024",
      "Semana de la Industria 5.0: IA, Empleabilidad y Productividad Empresarial",
      "Industry 5.0 Week: AI, Employability and Business Productivity",
    ],
    ["2024", "Bootcamp Internacional", "International Bootcamp"],
    [
      "2024",
      "Congreso Internacional: Tecnologías Emergentes Aplicadas a la Ingeniería y Arquitectura",
      "International Congress: Emerging Technologies Applied to Engineering and Architecture",
    ],
    [
      "2024",
      "La Inteligencia Artificial: Ángel o Demonio",
      "Artificial Intelligence: Angel or Demon",
    ],
    [
      "2023",
      "Congreso Internacional de Ingeniería y Arquitectura",
      "International Congress of Engineering and Architecture",
    ],
    [
      "2023",
      "Webinar Internacional de Ingeniería de Sistemas e Ingeniería de Software",
      "International Webinar on Systems Engineering and Software Engineering",
    ],
    [
      "2022",
      "Taller de Empleabilidad – Caja Huancayo",
      "Employability Workshop – Caja Huancayo",
    ],
    [
      "2022",
      "Congreso Internacional de la Facultad de Ciencias de Gestión",
      "International Congress of the Faculty of Management Sciences",
    ],
    ["2022", "Habilidades Digitales", "Digital Skills"],
    [
      "2022",
      "Semana de la Ingeniería y Arquitectura",
      "Engineering and Architecture Week",
    ],
    [
      "2022",
      "Webinar Internacional: Análisis Forense en la Nube",
      "International Webinar: Cloud Forensics",
    ],
  ],

  // Frases para el comando `fortune`: ['español', 'english']
  fortunes: [
    [
      "Primero hazlo funcionar, luego hazlo bonito y al final hazlo rápido.",
      "Make it work, then make it pretty, and only then make it fast.",
    ],
    [
      "Un bug es solo una función que aún no entiendes.",
      "A bug is just a feature you do not understand yet.",
    ],
    [
      "Haz commits pequeños: tu yo del futuro te lo agradecerá.",
      "Make small commits: your future self will thank you.",
    ],
    [
      "La mejor infraestructura es la que se recrea con un solo comando.",
      "The best infrastructure is the one you can recreate with a single command.",
    ],
    [
      "Si lo haces dos veces, automatízalo.",
      "If you do it twice, automate it.",
    ],
    [
      "Los logs de hoy son la tranquilidad de mañana.",
      "Today's logs are tomorrow's peace of mind.",
    ],
    [
      "La nube es la computadora de otra persona; Terraform es tu lista de compras.",
      "The cloud is someone else's computer; Terraform is your shopping list.",
    ],
    [
      "En producción nadie escucha excusas, solo métricas.",
      "Production does not hear excuses, only metrics.",
    ],
    [
      "Un buen README vale más que mil mensajes de “¿cómo se corre esto?”.",
      "A good README beats a thousand “how do I run this?” messages.",
    ],
    [
      "Duerme: el bug seguirá ahí mañana, pero tu cerebro lo verá distinto.",
      "Sleep on it: the bug will still be there tomorrow, but your brain will see it differently.",
    ],
  ],
};

// Arte ASCII del encabezado (línea por línea)
export const ART = [
  " ____        _               _ _",
  "/ ___|  __ _| | __ _ ___    | (_)_ __ ___   ___ _ __   ___ ____",
  "\\___ \\ / _` | |/ _` / __|_  | | | '_ ` _ \\ / _ \\ '_ \\ / _ \\_  /",
  " ___) | (_| | | (_| \\__ \\ |_| | | | | | | |  __/ | | |  __// /",
  "|____/ \\__,_|_|\\__,_|___/\\___/|_|_| |_| |_|\\___|_| |_|\\___/___|",
];
