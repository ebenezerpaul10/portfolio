/**
 * Centralized minimalist portfolio content for Cyberverse.
 * Verified personal identity, technologies, projects, milestones, and contact links.
 */

export const PROFILE = {
  brand: 'EBENEZER PAUL',
  brandSubtitle: 'Defensive Security',
  name: 'EBENEZER PAUL',
  fullName: 'Ebenezer Paul',
  handle: 'ebenezerpaul10',
  heroHeadline: 'Cybersecurity | Defensive Security',
  heroTagline: 'Building. Analyzing. Defending.',
  heroIntro: 'Focused on network security, Linux hardening and threat detection.',
  institution: 'Karunya Institute of Technology and Sciences',
  location: 'Coimbatore, India',
  osSetup: 'Kali Linux + Windows Dual-Boot',
  availability: 'Open to opportunities, collaboration and meaningful conversations.',
  email: 'ebenezerpaul787@gmail.com',
  phone: '+91 79045 09223',
  phoneHref: 'tel:+917904509223',
  whatsappHref: 'https://wa.me/917904509223?text=Hi%20Ebenezer%2C%20I%20visited%20your%20portfolio.',
  github: 'https://github.com/ebenezerpaul10',
  linkedin: 'https://www.linkedin.com/in/ebenezer-paul-dev',
  resumeUrl: './assets/Ebenezer_Paul_G_Resume.pdf',
};

export const ABOUT_CONTENT = {
  intro:
    "I'm Ebenezer Paul, a cybersecurity student interested in understanding how systems fail and how to make them more secure.",
  focus:
    'My focus is on network forensics, Linux security and defensive security engineering.',
};

export const SKILL_ORBITS = [
  {
    id: 'security',
    label: 'Security & Analysis',
    colorHex: '#00f0ff',
    colorInt: 0x00f0ff,
    radius: 3.15,
    tiltX: 0.44,
    tiltZ: 0.18,
    speed: 0.24,
    skills: [
      { name: 'Wireshark', role: 'Security & Analysis', focus: 'Packet inspection & protocol analysis' },
      { name: 'Nmap', role: 'Security & Analysis', focus: 'Network discovery & port enumeration' },
      { name: 'OWASP Top 10', role: 'Security & Analysis', focus: 'Web vulnerability risk modeling' },
      { name: 'MITRE ATT&CK', role: 'Security & Analysis', focus: 'Adversary technique mapping' },
      { name: 'Sysmon / ELK', role: 'Security & Analysis', focus: 'Endpoint telemetry & log correlation' },
    ],
  },
  {
    id: 'systems',
    label: 'Systems & Infrastructure',
    colorHex: '#3b82f6',
    colorInt: 0x3b82f6,
    radius: 4.45,
    tiltX: -0.38,
    tiltZ: -0.28,
    speed: -0.17,
    skills: [
      { name: 'Linux', role: 'Systems & Infrastructure', focus: 'System administration & internals' },
      { name: 'Docker', role: 'Systems & Infrastructure', focus: 'Container isolation & runtime posture' },
      { name: 'UFW', role: 'Systems & Infrastructure', focus: 'Host firewall policy enforcement' },
      { name: 'CIS Benchmarks', role: 'Systems & Infrastructure', focus: 'Baseline hardening compliance' },
      { name: 'Windows Server', role: 'Systems & Infrastructure', focus: 'Event log & host auditing' },
    ],
  },
  {
    id: 'development',
    label: 'Development',
    colorHex: '#8b5cf6',
    colorInt: 0x8b5cf6,
    radius: 5.75,
    tiltX: 0.24,
    tiltZ: -0.46,
    speed: 0.13,
    skills: [
      { name: 'Python', role: 'Development', focus: 'Security automation & tooling' },
      { name: 'Scapy', role: 'Development', focus: 'Custom packet crafting & sniffing' },
      { name: 'Bash', role: 'Development', focus: 'Shell scripting & system audits' },
      { name: 'Git', role: 'Development', focus: 'Version control & release workflows' },
      { name: 'C / C++ Basics', role: 'Development', focus: 'Memory model & systems fundamentals' },
    ],
  },
];

export const PROJECT_WORLDS = [
  {
    id: 'packetpulse',
    num: '01',
    code: '01',
    title: 'PACKETPULSE',
    description: 'Real-time network monitoring and packet analysis.',
    detailOverview:
      'Captures and dissects live IP, TCP, UDP, and ICMP packets on local interfaces to flag suspicious scan spikes and ARP anomalies.',
    stack: ['Python', 'Scapy', 'PCAP', 'tshark'],
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
  {
    id: 'syshardener',
    num: '02',
    code: '02',
    title: 'SYSHARDENER',
    description: 'Linux security auditing and configuration hardening.',
    detailOverview:
      'Audits SSH configuration, listening ports, UFW firewall posture, and permission baselines against CIS hardening guidelines.',
    stack: ['Linux', 'Bash', 'UFW', 'CIS Benchmarks'],
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
  {
    id: 'cipherlock',
    num: '03',
    code: '03',
    title: 'CIPHERLOCK',
    description: 'Secure file storage using authenticated encryption.',
    detailOverview:
      'Provides local CLI file encryption with PBKDF2 key derivation and AES-256-GCM integrity verification.',
    stack: ['Python', 'AES-256-GCM', 'PBKDF2'],
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
  {
    id: 'threathunt',
    num: '04',
    code: '04',
    title: 'THREATHUNT',
    description: 'SOC telemetry analysis and threat detection.',
    detailOverview:
      'Correlates Windows Event IDs, Sysmon telemetry, and Linux auth.log streams to surface brute-force and execution anomalies.',
    stack: ['Sysmon', 'ELK', 'MITRE ATT&CK'],
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
];

export const JOURNEY_MILESTONES = [
  {
    step: '01',
    date: 'Karunya Institute',
    title: 'B.Tech in Cybersecurity',
    description: 'Core foundation in computer networks, operating systems and defensive security.',
  },
  {
    step: '02',
    date: 'Hands-on Practice',
    title: 'Packet & SOC Analysis',
    description: 'Analyzed packet captures alongside Sysmon and Linux host telemetry in lab environments.',
  },
  {
    step: '03',
    date: 'Personal Projects',
    title: 'Security Tooling',
    description: 'Built PacketPulse, SysHardener, CipherLock and ThreatHunt to practice defense at the wire.',
  },
  {
    step: '04',
    date: 'Present',
    title: 'Linux Security Workstation',
    description: 'Working in a Kali Linux and Windows dual-boot setup; open to cybersecurity internships.',
  },
];

export const SOC_EVENTS = [
  {
    sev: 'HIGH',
    mitre: 'T1059.001',
    source: 'Sysmon',
    msg: 'Encoded PowerShell execution flagged from shell parent process.',
  },
  {
    sev: 'MED',
    mitre: 'T1110.001',
    source: 'auth.log',
    msg: 'Repeated SSH authentication failures observed on external host.',
  },
  {
    sev: 'LOW',
    mitre: 'CIS-5.2',
    source: 'SysHardener',
    msg: 'SSH root login disabled and host firewall baseline active.',
  },
];
