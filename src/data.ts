// Edit this file to personalize the portfolio.
export const profile = {
  name: 'Md. Abid Chowdhury',
  initials: 'ac',
  role: 'Robotics & Mechatronics Engineer · Founding Researcher',
  institution: 'BioDynamics Lab · University of Dhaka',
  location: 'Dhaka, Bangladesh',
  email: 'abid.chowdhury.ban@gmail.com',
  image: '/images/abid_chowdhury.jpg',
  links: {
    'Google Scholar': 'https://scholar.google.com/citations?hl=en&user=hT2Xo8AAAAAJ',
    GitHub: 'https://github.com/mdabidchowdhury',
    LinkedIn: 'https://www.linkedin.com/in/md-abid-chowdhury-485288259/',
    ORCID: 'https://orcid.org/0009-0007-3197-5168',
  },
};

export type Project = {
  id: number;
  title: string;
  category: string;
  mediaLabel: string;
  year: string;
  description: string;
  image?: string;
  video?: string;
  tags: string[];
  awards?: string[];
  paperUrl?: string;
  videoUrl?: string;
  pageUrl?: string;
  worksKey?: string;
  detail: string;
  github: string;
};

export const projects: Project[] = [
  {
    id: 1,
    title: 'Bat-inspired passive UAV perching',
    category: 'Aerial Robotics',
    mediaLabel: 'AERIAL ROBOTICS',
    year: 'Jan 2026 — Present',
    image: '/images/claw.png',
    video: '/videos/bat_perching_loop.mp4',
    worksKey: 'bat-uav',
    description:
      'A bio-inspired passive-locking and active-unlocking perching mechanism enabling UAVs to hang onto cylindrical structures for extended sensing missions.',
    tags: ['Bio-Inspired Design', 'UAV Perching', 'FEA Simulation', 'MuJoCo'],
    detail:
      'This undergraduate thesis develops a bat-inspired passive-locking and active-unlocking perching mechanism that enables a multi-rotor UAV to perch persistently on cylindrical structures such as branches and poles without continuous flight power draw.\n\nMy contributions cover analytical modeling of the locking/unlocking mechanics, structural FEA and topology validation loops in ANSYS, and dynamic simulation of perching envelopes in MuJoCo.',
    github: 'https://github.com/topics/uav',
  },
  {
    id: 2,
    title: 'Flexipede: modular myriapod robot',
    category: 'Field Robotics',
    mediaLabel: 'FIELD ROBOTICS',
    year: 'Jul 2024 — Dec 2025',
    image: '/images/decipede.png',
    video: '/videos/flexipede-loop.mp4',
    worksKey: 'decipede',
    awards: ['2nd Place, WICE 2026', '4th Place, GRIC 2026'],
    paperUrl: 'https://doi.org/10.3390/robotics15070129',
    videoUrl: 'https://www.youtube.com/watch?v=Z5v3K2po9FQ',
    pageUrl: '/flexipede.html',
    description:
      'A bio-inspired, modular myriapod robot using coupled compliant segments and a single-actuator gait policy to traverse rough, unstructured terrain.',
    tags: [
      'FEA Simulation',
      'Robot Simulation',
      'Kinematic Modeling',
      'Control Systems',
      'Bio-inspired Robotics',
      'MATLAB / Python',
    ],
    detail:
      'Flexipede is a modular myriapod robot built for unstructured terrain traversal, coupling mechanical compliance across identical segments so a single control policy scales cleanly across leg counts.\n\nMy research contributions focused on kinematic synthesis and locus modeling, ANSYS Rigid Dynamics multi-body gait and deformation simulation, Webots Python gait control, and quantitative analysis of substrate traversal and turning-radius performance. Published in MDPI Robotics (Q1).',
    github: '/flexipede.html',
  },
  {
    id: 3,
    title: 'Biomimetic sea turtle swimming robot',
    category: 'Underwater Robotics',
    mediaLabel: 'UNDERWATER',
    year: 'Sep 2024 — Present',
    image: '/images/turtle.png',
    // TODO: Optional web-optimized local loop video (e.g., '/videos/turtlebot-loop.mp4')
    video: '/videos/turtlebot-loop.mp4',
    // TODO: Replace '#TODO_TURTLEBOT_VIDEO_URL' with your YouTube demo URL (hidden automatically while TODO)
    videoUrl: '#TODO_TURTLEBOT_VIDEO_URL',
    worksKey: 'turtlebot',
    awards: ["1st Place, Robotronics Fest '26"],
    description:
      'A modular sea-turtle-inspired underwater robot pairing minimal-actuator pectoral fin flapping with coupled CFD/FEA optimization and sim-to-real thrust validation.',
    tags: [
      'Bio-inspired Robotics',
      'CFD Simulation',
      'FEA Simulation',
      'ANSYS',
      'MuJoCo',
      'Webots',
      'Kinematic Modeling',
      'Thrust Validation',
      'ESP32 / Arduino',
    ],
    detail:
      'Developed at the BioDynamics Lab, University of Dhaka, this biomimetic sea turtle platform investigates high-efficiency underwater propulsion using a minimal-actuator flapping pectoral fin mechanism.\n\nMy work centers on coupled ANSYS CFD hydrofoil drag/streamline studies and static structural hull FEA, building MuJoCo and Webots underwater digital twins for kinematic prediction, and validating simulated thrust against load-cell water-tank and pool trials.',
    github: 'https://github.com/topics/underwater-robotics',
  },
  {
    id: 4,
    title: 'Composite overwrapped steel pipelines',
    category: 'FEA & Multiphysics',
    mediaLabel: 'MULTIPHYSICS FEA',
    year: '2025 — May 2026',
    image: '/assets/works/steel-pipes/acp-helical-fiber-vectors.png',
    worksKey: 'steel-pipes',
    paperUrl: 'https://ssmssjournal.com/index.php/jssmss/article/view/20',
    pageUrl: '/overwrap.html',
    description:
      'Finite element investigation of burst-pressure enhancement in pressurized steel pipelines using multi-layer carbon and glass fiber overwraps in ANSYS ACP and Explicit Dynamics.',
    tags: [
      'FEA Simulation',
      'ANSYS ACP',
      'Composite Materials',
      'Static Structural',
      'Pressure Vessel Analysis',
      'Numerical Modeling',
    ],
    detail:
      'This numerical study evaluates how composite material selection and helical fiber winding angles govern burst-pressure enhancement in rehabilitated steel transmission pipelines.\n\nUsing ANSYS ACP (Pre), Static Structural, and Explicit Dynamics, multi-layer carbon and glass fiber composite overwraps were modeled across variable winding orientations to quantify defect stress relief, hoop reinforcement efficiency, and failure thresholds. Published in the Journal of Science, Technology, and Mechanical System Studies (May 2026).',
    github: '/overwrap.html',
  },
];

export type Publication = {
  id: number;
  title: string;
  authors: string;
  venue: string;
  year: string;
  type: string;
  doi: string;
  articleUrl?: string;
  videoUrl?: string;
  abstract: string;
  bibtex: string;
};

export const publications: Publication[] = [
  {
    id: 1,
    title: 'Flexipede: A Bio-Inspired, Modular Myriapod Robot for Rough-Terrain Traversal',
    authors:
      'Samudra Jit Saha, Md. Abid Chowdhury, Sayma Islam, Shamim Ahmed Deowan, Shifat E. Arman, and Abhishek K. Ghosh',
    venue: 'Robotics (MDPI), Q1',
    year: '2026',
    type: 'Journal',
    doi: 'https://doi.org/10.3390/robotics15070129',
    videoUrl: 'https://www.youtube.com/watch?v=Z5v3K2po9FQ',
    abstract:
      "This work presents Flexipede, a bio-inspired modular myriapod robot designed for traversing rough terrain. The robot uses a single-actuator bipedal walking mechanism that mimics myriapod kinematics, reducing actuation complexity while maintaining adaptability across rough terrains. The study covers the robot's kinematic synthesis, multi-body dynamic simulation, and terrain-traversal performance evaluation.",
    bibtex:
      '@article{saha2026flexipede,\n  title={Flexipede: A Bio-Inspired, Modular Myriapod Robot for Rough-Terrain Traversal},\n  author={Saha, Samudra Jit and Chowdhury, Md Abid and Islam, Sayma and Deowan, Shamim Ahmed and Arman, Shifat E and Ghosh, Abhishek K},\n  journal={Robotics},\n  volume={15},\n  number={7},\n  pages={129},\n  year={2026},\n  publisher={MDPI}\n}',
  },
  {
    id: 2,
    title:
      'Material Selection and Fiber Orientation Effects in Composite Overwrapped Steel Pipelines: A Numerical Study for Burst Pressure Enhancement',
    authors:
      'Samudra Jit Saha, Marufa Akter, Nowreen Jahan, Sayma Islam, Abid Chowdhury, and Md. Abdus Shabur',
    venue: 'Journal of Science, Technology, and Mechanical System Studies (JSSMSS)',
    year: '2026',
    type: 'Journal',
    doi: 'https://doi.org/10.65904/3083-3604.2026.02.05',
    articleUrl: 'https://ssmssjournal.com/index.php/jssmss/article/view/20',
    abstract:
      'This study numerically investigates how material selection and fiber winding angle affect the burst pressure performance of composite-overwrapped steel pipelines. Multi-layer carbon and glass fiber composite systems are modeled in ANSYS ACP (Pre) and Explicit Dynamics to evaluate stress redistribution and identify optimal hoop-reinforcement orientations under extreme internal pressure.',
    bibtex:
      '@article{saha2026material,\n  title={Material Selection and Fiber Orientation Effects in Composite Overwrapped Steel Pipelines: A Numerical Study for Burst Pressure Enhancement},\n  author={Saha, Samudra Jit and Akter, Marufa and Jahan, Nowreen and Islam, Sayma and Chowdhury, Abid and Shabur, Md. Abdus},\n  journal={Journal of Sustainable Smart Materials and Structural Systems},\n  volume={2},\n  pages={61--74},\n  year={2026}\n}',
  },
];

export const education = [
  {
    date: '2022 — 2026',
    title: 'B.Sc. in Robotics & Mechatronics Engineering',
    org: 'University of Dhaka',
    detail: 'CGPA: 3.30 / 4.00 (through 7th semester) · Dhaka, Bangladesh',
    description: 'Thesis: Bat-Inspired Passive Locking Claw and Leg Design and Development for UAVs',
    note: 'Thesis advisors: Dr. Shamim Ahmed Deowan, Shifat E. Arman',
  },
];

export const experience = [
  {
    date: 'Sep 2024 — Present',
    title: 'Founding Researcher',
    org: 'BioDynamics Lab, University of Dhaka',
    detail: 'Dhaka, Bangladesh · Supervisors: Dr. Shamim Ahmed Deowan, Shifat E. Arman',
    description:
      'Founding researcher driving numerical simulation, kinematic/dynamic modeling, FEA/CFD multiphysics, and control algorithms for bio-inspired aerial and underwater robots.',
    note: '',
  },
  {
    date: 'Feb 2024 — Present',
    title: 'Researcher',
    org: 'Cortex AI Lab',
    detail: 'Dhaka, Bangladesh · Director: Shifat E. Arman',
    description:
      'Conduct research across multidisciplinary fields of robotics and mechatronics, integrating machine learning, computer vision, and bio-inspired control frameworks.',
    note: '',
  },
  {
    date: 'Nov 2024 — Mar 2025',
    title: 'Undergraduate Research Assistant',
    org: 'Mechatronics and Artificial Intelligence in Medicine (MAIM) Lab',
    detail: 'Dhaka, Bangladesh · Director: Dr. Abhishek Kumar Ghosh',
    description:
      'Researcher on "Flexipede: A Bio-Inspired, Modular Myriapod Robot for Rough-Terrain Traversal," handling multi-body simulation, kinematic modeling, and traversal data analysis.',
    note: '',
  },
];

export const skillGroups = [
  { name: 'Programming & frameworks', skills: ['Python', 'C/C++', 'MATLAB', 'LaTeX', 'ROS 2 (Jazzy)'] },
  {
    name: 'AI & machine learning',
    skills: ['PyTorch', 'TensorFlow', 'Keras', 'Hugging Face', 'LangChain', 'Scikit-learn', 'OpenCV', 'Edge Impulse', 'CUDA'],
  },
  { name: 'Simulation & modeling', skills: ['Ansys', 'COMSOL Multiphysics', 'MuJoCo', 'Webots', 'Fusion 360', 'KiCAD'] },
  {
    name: 'Hardware & prototyping',
    skills: ['ESP32', 'Raspberry Pi Pico', 'STM32', 'PLC', 'Oscilloscope', 'Function Generator', '3D Printing'],
  },
];

export const achievements = [
  {
    year: '2026',
    title: 'Silver Medal (2nd Place) — Physics and Applied Engineering',
    description: '8th World Innovation Competition and Exhibition (WICE), Northern University Bangladesh',
  },
  {
    year: '2026',
    title: 'Winner (4th Place) — Robotics & IoT',
    description: '1st Global Robotics and Innovation Consortium 2026 (GRIC), United International University',
  },
  {
    year: '2026',
    title: "Champion (1st Place) — Robotics Project Showcase (Robotronics Fest '26)",
    description: 'Biomimetic Sea Turtle Swimming Robot · University of Dhaka',
  },
  {
    year: '2024',
    title: 'Research Grant — ICT Division Innovation Fund',
    description: 'ICT Ministry, Dhaka, Bangladesh',
  },
];

export type ProfessionalEntry = {
  id: string;
  date: string;
  title: string;
  org: string;
  detail: string;
  description: string;
  note?: string;
  tags: string[];
  current?: boolean;
  crossRefTab?: 'research';
  image?: string;
  imageAlt?: string;
  worksKey?: string;
};

export const professionalProjects: ProfessionalEntry[] = [
  {
    id: 'star-innovative-uav',
    date: 'Sep 2026 — Oct 2026',
    title: 'UAV Hardware & Control Systems Engineering Contract',
    org: 'Star Innovative Labs',
    detail: 'Dhaka, Bangladesh · Contractual Engineering',
    description:
      'Two-month engineering contract focused on optimizing multi-rotor drone hardware integration, flight control tuning and integration, and repeatable fabrication workflows.',
    tags: ['UAV Systems', 'Flight Control', 'Hardware Integration', 'ArduPilot / Betaflight', 'Systems Engineering'],
    image: '/images/star_innovative.jpg',
    imageAlt: 'Multi-rotor UAV hardware integration bench at Star Innovative Labs',
    worksKey: 'star-innovative-uav',
  },
  {
    id: 'du-ura-validation',
    date: 'Sep 2024 — Sep 2025',
    title: 'Undergraduate Research Assistant',
    org: 'Department of Robotics & Mechatronics Engineering, University of Dhaka',
    detail: 'Dhaka, Bangladesh · Applied Simulation & Experimental Validation',
    description:
      'Executed coupled ANSYS FEA/CFD multiphysics simulations, mechanical test-rig validation, and experimental thrust and performance data analysis across bio-inspired hardware platforms.',
    note: 'Full academic publications and robot prototypes are cataloged on the Research tab.',
    tags: ['ANSYS FEA/CFD', 'Mechanical Validation', 'Experimental Analysis', 'Multiphysics Simulation'],
    crossRefTab: 'research',
  },
  /*
   * TEMPLATE — Copy and uncomment this block to add future industry or consulting projects:
   * {
   *   id: 'future-contract-slug',
   *   date: 'Month YYYY — Month YYYY',
   *   title: 'Role or Contract Title',
   *   org: 'Company / Lab Name',
   *   detail: 'Location · Engagement Type',
   *   description: 'Concise engineering summary of deliverables, systems built, and measured impact.',
   *   tags: ['Tag 1', 'Tag 2', 'Tag 3'],
   *   current: false,
   * },
   */
];

export type PersonalProject = {
  id: string;
  group: 'collaborative' | 'solo';
  title: string;
  org?: string;
  year?: string;
  description: string;
  tags: string[];
  coverImage?: string;
  coverFit?: 'cover' | 'contain';
  worksKey?: string;
  linkUrl?: string;
  linkLabel?: string;
  pageUrl?: string;
  pageLabel?: string;
  extraLinks?: { label: string; url: string }[];
};

export const personalProjects: PersonalProject[] = [
  // Collaborative Robotics Builds
  {
    id: 'ros2-slam',
    group: 'collaborative',
    title: 'ROS 2 SLAM Mapping Robot',
    org: 'Collaborative Build',
    description:
      'Differential-drive autonomous mapping robot built on ROS 2 (Jazzy) and Raspberry Pi with an RPLidar A1 scanner for real-time 2D occupancy grid mapping via Cartographer and SLAM Toolbox, simulated in Gazebo and visualized in RViz2.',
    tags: ['ROS 2 (Jazzy)', 'SLAM & Navigation', 'RPLidar A1', 'Gazebo & RViz2', 'Raspberry Pi', 'Python & C++'],
    coverImage: '/assets/works/ros2-slam/ros2-slam-demo.gif',
    worksKey: 'ros2-slam',
  },
  {
    id: 'lfr-robosoccer',
    group: 'collaborative',
    title: 'Line Follower (LFR) & Robo-Soccer Bots',
    org: 'Robotics Club, University of Dhaka',
    description:
      'High-speed autonomous line-following robot pairing a high-density IR phototransistor array with custom PID steering control, alongside custom aluminum-chassis 4WD robo-soccer competition platforms.',
    tags: ['PID Control', 'IR Sensor Arrays', 'Motor Drivers', 'Embedded C', 'Rapid Prototyping'],
    coverImage: '/assets/works/lfr-robosoccer/assembled-lfr.jpg',
    worksKey: 'lfr-robosoccer',
  },

  // Solo Hardware & Software Projects (add photos to src/worksData.ts to enable Works gallery buttons)
  {
    id: 'dhaka-physarum',
    group: 'solo',
    title: 'Dhaka Physarum: Bio-Inspired Transit & Monsoon Simulator',
    description:
      'GPU-accelerated slime-mould (Physarum polycephalum) transport network simulator over Metropolitan Dhaka’s OSM rivers, 18 WorldPop hubs, and Copernicus GLO-30 DEM elevation — benchmarked against real Dhaka arterials + MRT Line 6, with a live WebGL2 browser simulator.',
    tags: ['Taichi CUDA', 'WebGL2', 'Bio-Inspired Networks', 'NetworkX', 'Copernicus DEM', 'Interactive Sim'],
    coverImage: '/assets/physarum/showcase_hero_card.webp',
    pageUrl: './physarum.html',
    pageLabel: 'Play Live & Case Study',
    worksKey: 'dhaka-physarum',
  },
  {
    id: 'esp32-radar-guard',
    group: 'solo',
    title: 'ESP32-Edge-ML-Radar-Guard',
    description:
      'Edge machine learning Wi-Fi CSI biometric presence-detection system deployed and benchmarked directly on an ESP32-S3 microcontroller.',
    tags: ['Edge ML', 'ESP32-S3', 'Wi-Fi CSI', 'Embedded Systems', 'Signal Processing'],
    coverImage: '/images/real_lab_results.png',
    coverFit: 'contain',
    linkUrl: 'https://github.com/mdabidchowdhury/ESP32-Edge-ML-Radar-Guard',
    linkLabel: 'GitHub',
    worksKey: 'esp32-radar-guard',
  },
  {
    id: 'am32-esc-stack',
    group: 'solo',
    title: 'Custom 4-in-1 55A AM32 ESC & Flight Controller Stack',
    description:
      'Custom KiCad 9.0 PCB design for a 4-in-1 55A AM32 ESC and flight controller stack integrated with ELRS, optical flow/ToF, and dual u-blox M10 GPS avionics. Honestly, Claude answered questions about the design and provided feedback on the layout and component selection. So high chance the PCB is wrong. A work in progress, finding and solving errors one at a time.',
    tags: ['KiCad 9.0', 'PCB Design', 'Power Electronics', 'AM32', 'UAV Avionics'],
    coverImage: '/images/esc_pcb2.png',
    worksKey: 'am32-esc-stack',
  },
  // {
  //   id: 'hri-desk-companion',
  //   group: 'solo',
  //   title: 'ESP32-S3 HRI Desk-Companion Robot',
  //   description:
  //     'Human-robot interaction desk-companion prototype built on an ESP32-S3 CAM with a miniature OLED display rendering an animated face for posture monitoring and break reminders.',
  //   tags: ['HRI', 'ESP32-S3 CAM', 'Embedded Vision', 'OLED UI'],
  //   worksKey: 'hri-desk-companion',
  // },
  {
    id: 'qmk-macropad',
    group: 'solo',
    title: 'Custom 12-Key QMK/VIA Mechanical Macropad',
    description:
      'Scratch-built 4×3 mechanical switch macropad powered by a Raspberry Pi Pico with dual KY-040 rotary encoders and a custom 3D-printed enclosure.',
    tags: ['Raspberry Pi Pico', 'QMK / VIA', 'Firmware', '3D Printing'],
    coverImage: '/images/qmk-macro-pad.jpg',
    worksKey: 'qmk-macropad',
  },
  {
    id: 'academic-web-tools',
    group: 'solo',
    title: 'Interactive Games & Utility Web Tools',
    description:
      'Lightweight, offline-first single-file PWAs and visualizers including multiple small games, an offline workout/streak tracker, and a local OpenAlex + Playwright + Ollama research lab discovery pipeline.',
    tags: ['PWA', 'JavaScript', 'Python', 'Local LLM Pipeline', 'Data Visualization'],
    coverImage: '/images/browser_games.png',
    extraLinks: [
      { label: 'Mini Coding Games Inspired from The Farmer was replaced', url: 'https://mdabidchowdhury.github.io/gamepy/' },
      { label: 'Gym Tracker', url: 'https://mdabidchowdhury.github.io/gym-tracker/' },
    ],
    worksKey: 'academic-web-tools',
  },
  {
    id: 'bench-builds',
    group: 'solo',
    title: 'Hardware Prototyping & Bench Builds ("And More")',
    description:
      'DIY electronics and instrumentation builds including a high-rate ESP32-S3 + INA226 100A shunt drone power logger (Work in progress), a 3S 18650 mini router UPS pack, and custom DC battery conversions.',
    tags: ['Instrumentation', 'Li-ion / BMS', 'Soldering', 'Hardware Prototyping'],
    worksKey: 'bench-builds',
  },
];
