/**
 * Centralized verified portfolio content for CYBERVERSE.
 * All identity details, skills, projects, milestones, and links come strictly
 * from Ebenezer Paul G's verified portfolio history.
 */

export const PROFILE = {
  brand: 'CYBERVERSE',
  brandSubtitle: 'Explore the Mind Behind the Defense',
  name: 'EBENEZER PAUL',
  fullName: 'Ebenezer Paul G',
  handle: 'ebenezerpaul10',
  heroHeadline: 'DEFENDING DIGITAL FRONTIERS.',
  heroTagline: 'Analyzing Attack Vectors. Building Resilient Systems.',
  heroIntro:
    "I'm a cybersecurity student and defensive security enthusiast focused on network forensics, traffic anomaly detection, Linux hardening and secure software development.",
  institution: 'Karunya Institute of Technology and Sciences',
  location: 'Singanallur, Coimbatore (IST)',
  osSetup: 'Kali Linux (Hyprland Wayland) + Windows Dual-Boot',
  availability: 'Open to Cybersecurity Internships & Entry-Level SOC Roles',
  email: 'ebenezerpaul787@gmail.com',
  phone: '+91 79045 09223',
  phoneHref: 'tel:+917904509223',
  whatsappHref: 'https://wa.me/917904509223?text=Hi%20Ebenezer,%20saw%20your%20CYBERVERSE%20portfolio!',
  github: 'https://github.com/ebenezerpaul10',
  linkedin: 'https://www.linkedin.com/in/ebenezer-paul-dev',
  resumeUrl: './assets/Ebenezer_Paul_G_Resume.pdf',
};

export const ABOUT_PILLARS = [
  {
    code: 'PILLAR 01 // HARDENING',
    title: 'Defensive Security & Hardening',
    description:
      'Dedicated to applying defense-in-depth principles, CIS security baselines, UFW/iptables egress hygiene, and system hardening across Linux and Windows environments.',
  },
  {
    code: 'PILLAR 02 // TELEMETRY',
    title: 'Network & Traffic Forensics',
    description:
      'Dissecting packet captures, inspecting TCP/IP flows, spotting periodic C2/DNS anomalies with Wireshark and tshark, and building automated Scapy inspection scripts.',
  },
  {
    code: 'PILLAR 03 // TOOLING',
    title: 'Secure Software & Scripting',
    description:
      'Writing clean, maintainable security utilities in Python and Bash while applying OWASP Top-10 defensive verification and authenticated cryptography.',
  },
];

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
      { name: 'Wireshark', role: 'Deep packet inspection, protocol hierarchy & stream carving' },
      { name: 'Nmap', role: 'Network discovery, port scanning & NSE fingerprinting' },
      { name: 'OWASP Top 10', role: 'Broken access control, auth & input-validation security checks' },
      { name: 'Sysmon / ELK', role: 'Process/network event logging & centralized SIEM triage' },
      { name: 'MITRE ATT&CK', role: 'Mapping attacker behaviors to adversarial techniques' },
    ],
  },
  {
    id: 'systems',
    label: 'Systems & Environments',
    colorHex: '#3b82f6',
    colorInt: 0x3b82f6,
    radius: 4.45,
    tiltX: -0.38,
    tiltZ: -0.28,
    speed: -0.17,
    skills: [
      { name: 'Linux', role: 'Daily-driver defensive operations & kernel/process telemetry' },
      { name: 'Debian / Arch / Ubuntu', role: 'Multi-distro server configuration, Kali Hyprland & hygiene' },
      { name: 'iptables / UFW', role: 'Host firewall rule engineering & strict egress filtering' },
      { name: 'CIS Benchmarks', role: 'Automated baseline auditing for SSH, ports & permissions' },
      { name: 'Docker', role: 'Isolated lab containers & reproducible security benches' },
      { name: 'Windows Server Auditing', role: 'Event ID 4624/4625/4688 analysis & host logging' },
    ],
  },
  {
    id: 'development',
    label: 'Development & Scripting',
    colorHex: '#8b5cf6',
    colorInt: 0x8b5cf6,
    radius: 5.75,
    tiltX: 0.24,
    tiltZ: -0.46,
    speed: 0.13,
    skills: [
      { name: 'Python', role: 'Security automation scripts, parsers & custom analyzers' },
      { name: 'Scapy', role: 'Programmatic packet sniffing, dissection & anomaly detection' },
      { name: 'Bash', role: 'CLI pipelines, system audit automation & dotfile provisioning' },
      { name: 'AES-256', role: 'Authenticated symmetric encryption with AES-GCM-256' },
      { name: 'PBKDF2', role: 'Key derivation hardening for client-side file vaults' },
      { name: 'Git / GitHub', role: 'Version-controlled workflows & reproducible lab docs' },
      { name: 'C / C++ Basics', role: 'Memory layout, pointers & low-level systems foundations' },
    ],
  },
];

export const PROJECT_WORLDS = [
  {
    id: 'packetpulse',
    num: '01',
    code: 'PROJECT 01 // NETWORK FORENSICS',
    title: 'PACKETPULSE',
    subtitle: 'Real-Time Network Sentinel',
    theme: 'Network forensics and traffic monitoring',
    accentHex: '#00f0ff',
    description:
      'A lightweight network traffic analyzer built with Python and Scapy that flags suspicious port scans, ARP spoofing attempts, and unusual broadcast volume in local subnets.',
    highlights: [
      'Captures and inspects live local subnet frames using Python and Scapy.',
      'Detects sequential SYN port sweep spikes and ARP cache poisoning bursts.',
      'Surfaces anomalous host-to-host flows and PCAP conversation summaries cleanly.',
    ],
    stack: ['Python', 'Scapy', 'PCAP', 'Network Forensics', 'tshark'],
    command: 'python3 packetpulse.py --iface wlan0 --detect syn-scan,arp-spoof',
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
  {
    id: 'syshardener',
    num: '02',
    code: 'PROJECT 02 // LINUX INFRASTRUCTURE DEFENSE',
    title: 'SYSHARDENER',
    subtitle: 'Linux Security Baseline Auditor',
    theme: 'Linux infrastructure defense',
    accentHex: '#3b82f6',
    description:
      'Automated audit script checking CIS benchmarks, open ports, SSH configurations, user permission hygiene, and world-writable directories with actionable markdown reports.',
    highlights: [
      'Validates /etc/ssh/sshd_config directives including PermitRootLogin and key policies.',
      'Audits listening sockets, UFW/iptables posture, SUID binaries, and file permissions.',
      'Generates prioritized markdown hardening reports mapped to CIS controls.',
    ],
    stack: ['Linux', 'Bash', 'CIS Benchmarks', 'UFW / iptables', 'SSH Hardening'],
    command: 'sudo ./syshardener.sh --profile cis-level1 --report audit-baseline.md',
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
  {
    id: 'cipherlock',
    num: '03',
    code: 'PROJECT 03 // CRYPTOGRAPHY & SECURE STORAGE',
    title: 'CIPHERLOCK',
    subtitle: 'Zero-Knowledge AES-256 Vault',
    theme: 'Cryptography and secure storage',
    accentHex: '#8b5cf6',
    description:
      'Cross-platform CLI tool for client-side authenticated file encryption using PBKDF2 key derivation and AES-GCM-256, ensuring cryptographic confidentiality and tamper detection.',
    highlights: [
      'Derives high-entropy keys from user passphrases via salted PBKDF2.',
      'Performs authenticated encryption with AES-256-GCM to verify integrity on decryption.',
      'Maintains a zero-knowledge local CLI workflow with clear error handling on tampered blobs.',
    ],
    stack: ['Python', 'Cryptography', 'AES-256 GCM', 'PBKDF2', 'CLI Vault'],
    command: 'python3 cipherlock.py encrypt --in artifact.bin --out artifact.clk --kdf pbkdf2',
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
  {
    id: 'threathunt',
    num: '04',
    code: 'PROJECT 04 // SOC OPERATIONS & THREAT DETECTION',
    title: 'THREATHUNT',
    subtitle: 'SOC Analysis & Log Telemetry Lab',
    theme: 'SOC operations and threat detection',
    accentHex: '#00f0ff',
    description:
      'Hands-on detection engineering lab analyzing Sysmon, auth.log, and Windows Event IDs to detect brute force, lateral movement, and privilege escalation techniques.',
    highlights: [
      'Correlates Windows Event IDs 4624/4625/4688 and Sysmon Event IDs 1 & 3.',
      'Separates automated SSH brute-force noise from true credential compromise pivots.',
      'Maps confirmed host and network telemetry directly to MITRE ATT&CK L1 triage runbooks.',
    ],
    stack: ['Splunk / ELK', 'Sysmon', 'Wazuh', 'MITRE ATT&CK', 'Threat Hunting'],
    command: 'index=security (EventCode=4625 OR EventCode=4624) | stats count by src_ip',
    githubUrl: 'https://github.com/ebenezerpaul10',
  },
];

export const JOURNEY_MILESTONES = [
  {
    step: 'NODE 01',
    tag: 'FOUNDATION // COIMBATORE',
    title: 'B.Tech in Cybersecurity — Karunya Institute',
    meta: 'Karunya Institute of Technology and Sciences',
    description:
      'Building core grounding in computer networks, operating system internals, defensive architecture, and security operations.',
  },
  {
    step: 'NODE 02',
    tag: 'PACKET & LOG LABS',
    title: 'SOC Detection & PCAP Threat Hunting',
    meta: 'Wireshark · tshark · Splunk / ELK · Sysmon · Wazuh',
    description:
      'Running self-hosted lab triage on Linux auth.log and Windows Sysmon streams while analyzing DNS jitter and scan patterns in packet captures.',
  },
  {
    step: 'NODE 03',
    tag: 'DEFENSIVE ENGINEERING',
    title: 'Built PacketPulse, SysHardener, CipherLock & ThreatHunt',
    meta: 'Python · Scapy · Bash · AES-256 · CIS Benchmarks',
    description:
      'Created hands-on CLI tools and detection labs spanning subnet anomaly sensing, Linux baseline audits, authenticated file vaults, and SIEM runbooks.',
  },
  {
    step: 'NODE 04',
    tag: 'PRESENT // DUAL-OS STATION',
    title: 'Kali Linux (Hyprland) + Windows Lab & Internship Readiness',
    meta: 'Available for Cybersecurity Internships & L1 SOC Roles',
    description:
      'Operating a keyboard-driven Wayland dual-boot environment for offensive/defensive validation while actively seeking cybersecurity internships and SOC opportunities.',
  },
];

export const SOC_EVENTS = [
  {
    sev: 'HIGH',
    mitre: 'T1059.001',
    source: 'SYSMON-01',
    msg: 'powershell.exe -EncodedCommand JABz... spawned from cmd.exe',
    verdict: 'Escalate: Decode Base64 stager, inspect Sysmon Event ID 3 socket, isolate endpoint.',
  },
  {
    sev: 'MED',
    mitre: 'T1110.001',
    source: 'AUTH.LOG',
    msg: '48 failed sshd attempts from 185.220.101.x -> monitoring ASN pivot',
    verdict: 'Pivot: Check +/-15m window for Event 4624 / Accepted key before firewall block.',
  },
  {
    sev: 'HIGH',
    mitre: 'T1071.004',
    source: 'PACKETPULSE',
    msg: '60s periodic DNS TXT beacon + sequential SYN sweep detected',
    verdict: 'Isolate: Extract querying host via Scapy/tshark conversation table and trace parent PID.',
  },
  {
    sev: 'LOW',
    mitre: 'CIS-5.2',
    source: 'SYSHARDENER',
    msg: '/etc/ssh/sshd_config verified (PermitRootLogin no, UFW active)',
    verdict: 'Baseline Healthy: CIS benchmark control intact; zero unauthorized drift.',
  },
];
