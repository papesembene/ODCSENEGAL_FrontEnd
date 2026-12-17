import { TRAINING_TRANSLATIONS_EN } from "./training-translations.en.js"

// Reviewed against the matching public French copy; identifiers are never translated.
export const PUBLISHED_TRAINING_TRANSLATIONS_EN = {
  "startup-school-entrepreneuriat": {
    title: "Startup School – Entrepreneurship",
    description: "Startup School – Entrepreneurship is a course for young people with business ideas, ambitious individuals and aspiring entrepreneurs who want to develop their skills and turn their business projects into reality.",
    skills: ["Develop an entrepreneurial mindset and initiative.", "Encourage creativity and innovation.", "Learn to identify business opportunities.", "Support participants in designing and structuring their projects.", "Strengthen management, marketing and finance skills.", "Learn to prepare a realistic, persuasive business plan.", "Develop leadership, negotiation and decision-making skills.", "Prepare aspiring entrepreneurs for the challenges of business.", "Encourage financial independence and entry into employment."],
    careers: "Entrepreneur or business owner: start and manage your own business.\nStartup founder: develop an innovative business in various sectors.\nSelf-employed professional: run an independent, income-generating activity.\nProject founder: design and implement an economic or social project.\nSmall business manager: manage and develop a business.\nSales or marketing manager: contribute to an organisation's sales growth and commercial strategy.\nSocial entrepreneur: develop initiatives addressing social or community needs.",
  },
  "tech-broadband-fibre-optique-5g-adsl": {
    title: "Broadband Technology (Fibre Optics, 5G, ADSL)",
    description: "The Broadband Technology – Fibre Optics, 5G and ADSL course provides technical and vocational training for people seeking skills in telecommunications, networks and high-speed internet access technologies.",
    skills: ["Understand how fibre optic, 5G and ADSL technologies work.", "Install and connect telecommunications equipment.", "Carry out fibre optic cabling and connections.", "Test and measure installations.", "Configure modems, routers and Wi-Fi access points.", "Identify and diagnose internet connection faults.", "Perform preventive and corrective maintenance.", "Follow safety procedures during technical work.", "Provide a quality service to customers and businesses."],
    careers: "Fibre optic technician: install, connect and maintain fibre optic networks.\nInternet installation technician: install and configure connectivity equipment for homes and businesses.\nTelecommunications technician: work on telecommunications infrastructure.\nNetwork technician: install, configure and maintain network equipment.\nMaintenance technician: diagnose and repair internet connection faults.\nFTTH technician: deploy and connect fibre optic networks to subscribers.\nTechnical support technician: assist users with connectivity problems.\nWi-Fi and fixed 5G installer: set up wireless internet access solutions.",
  },
  "dev-web-mobile": TRAINING_TRANSLATIONS_EN["dev-web-mobile"],
  "support-applicatif": {
    title: "Application Support and Helpdesk",
    description: "The IT Support and Helpdesk course provides the knowledge and skills needed to install, configure, maintain and troubleshoot IT equipment.\nIt focuses on first-line technical support, resolving IT problems and assisting users.",
    skills: ["Train technicians to keep IT equipment working properly and provide effective user support.", "More specifically, the course aims to:", "Master IT and operating system fundamentals.", "Install and configure a computer and its peripherals.", "Diagnose and resolve common IT faults.", "Perform preventive and corrective equipment maintenance.", "Understand computer networking fundamentals.", "Help users resolve technical difficulties.", "Use incident management and ticketing tools.", "Apply essential IT security practices.", "Develop communication and teamwork skills.", "Provide first-line technical support in a professional environment."],
    careers: "IT support technician: help users and resolve computer and software problems.\nHelpdesk agent: receive, log and process IT support requests.\nIT maintenance technician: maintain, diagnose and repair IT equipment.\nIT assistant: help users work with digital tools.\nOn-site support technician: resolve colleagues' IT problems in person.\nTechnical support agent: provide remote or on-site assistance.\nJunior IT technician: help manage an organisation's IT equipment.\nAssistant network administrator: support basic network installation and maintenance.",
  },
  "dev-data": {
    title: "Data and Artificial Intelligence",
    description: "The Data and AI course prepares young people for careers in digital technology, data analysis and artificial intelligence.\nLearners develop the skills to collect, organise, process, analyse and interpret data to support decision-making.\nThey also explore and learn to use artificial intelligence tools and technologies.",
    skills: ["The Data and AI course aims to:", "Prepare young people to work in data science and artificial intelligence.", "Develop data collection, processing, management and analysis skills.", "Introduce programming, particularly Python.", "Use data analysis and visualisation tools.", "Understand artificial intelligence and machine learning fundamentals.", "Solve practical problems using data and digital technologies.", "Encourage innovation, entrepreneurship and entry into digital careers."],
    careers: "Data analyst\nData scientist\nData engineer\nData developer\nArtificial intelligence specialist\nPrompt engineer\nData management\nBusiness intelligence\nAutomation technician",
  },
  "referent-digital": TRAINING_TRANSLATIONS_EN["referent-digital"],
  hackeuses: {
    ...TRAINING_TRANSLATIONS_EN.hackeuses,
    skills: [...TRAINING_TRANSLATIONS_EN.hackeuses.skills, "Entrepreneurship"],
  },
  "aws-cloud": {
    ...TRAINING_TRANSLATIONS_EN["aws-cloud"],
    careers: "Cloud architect\nCloud administrator\nJunior DevOps engineer\nJunior site reliability engineer\nJunior platform engineer\nIT solutions supervisor\nSystems and network administrator\nFront-end developer",
  },
  "intelligence-artificielle": {
    title: "Audiovisual and Multimedia Production",
    description: "The Audiovisual and Multimedia course provides vocational and technical training in audiovisual production, visual communication and digital technology.",
    skills: ["Train technicians to design and produce audiovisual content.", "Master filming, framing and sound recording techniques.", "Develop video editing and audio processing skills.", "Use graphic design, animation and editing software.", "Master digital tools and multimedia communication techniques.", "Develop creativity, artistic awareness and innovation.", "Prepare learners for work in communications agencies, media and audiovisual production companies.", "Encourage entrepreneurship and digital projects."],
    careers: "Assistant audiovisual director.\nCamera operator.\nVideo editor.\nSound technician.\nProfessional photographer.\nGraphic designer.\nMotion designer.\nAudiovisual production technician.\nDigital content creator.\nProduction assistant.\nCommunity manager with additional digital communication skills.\nMultimedia technician.",
  },
  "cyber-security": {
    ...TRAINING_TRANSLATIONS_EN["cyber-security"],
    title: "Cybersecurity (hybrid learning)",
    description: "Hybrid training delivered mainly online, with in-person sessions at selected stages. It is designed for young people who want to develop and strengthen their skills.\nIt covers IT infrastructure security (servers, networks and cloud), security incident detection and response, penetration testing and vulnerability analysis.\n\nCombining theory with hands-on practice, it helps learners understand IT systems, identify vulnerabilities, prevent cyberattacks and implement effective solutions to protect data and digital infrastructure.",
  },
}
