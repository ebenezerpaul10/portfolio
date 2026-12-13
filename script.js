/**
 * Ebenezer Paul G — Editorial Cybersecurity Portfolio Core
 * Pure 2D High-Craft Interactive Engine (No 3D / Zero Dependencies)
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
  const canHoverDesktop = !isCoarsePointer;

  // =========================================================================
  // 1. Portfolio Data (Single Source of Truth)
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

  const DOMAINS_DETAIL = [
    {
      code: 'DOMAIN 01 // BLUE TEAM OPS',
      badge: 'PRIMARY TRACK',
      title: 'SOC & Threat Monitoring',
      summary:
        'Ingesting Linux auth logs and Windows Sysmon streams into Wazuh and Splunk to separate automated noise from real credential stuffing, encoded PowerShell execution, and persistence hooks.',
      signals: [
        'Windows Event IDs 4624 / 4625 / 4688 & Sysmon 1 / 3',
        'MITRE ATT&CK mapping & L1 escalation runbooks',
        'SSH brute-force burst vs. successful ASN login pivots',
      ],
      tools: ['Wazuh', 'Splunk', 'Sysmon', 'Suricata'],
    },
    {
      code: 'DOMAIN 02 // PACKET WIRE',
      badge: 'TRAFFIC FORENSICS',
      title: 'Network & Wi-Fi Security',
      summary:
        'Dissecting raw PCAPs and live interface streams to isolate DNS tunneling entropy, periodic C2 callbacks, ARP spoofing bursts, and wireless exposure across segmented lab subnets.',
      signals: [
        'Protocol hierarchy & endpoint conversation baselining',
        'Inter-arrival beacon jitter & high-entropy DNS labels',
        'UFW / iptables strict egress and service hardening',
      ],
      tools: ['Wireshark', 'tshark', 'Tcpdump', 'Suricata', 'Snort'],
    },
    {
      code: 'DOMAIN 03 // EXPOSURE AUDIT',
      badge: 'ENUMERATION',
      title: 'VAPT & Enumeration',
      summary:
        'Systematic host discovery, service/version fingerprinting, and controlled validation in isolated lab targets — connecting every offensive probe directly to its defensive log signature.',
      signals: [
        'TCP half-open SYN scans (-sS) & NSE script enumeration',
        'Service banner grabbing & misconfiguration validation',
        'Actionable remediation paired with firewall rule tuning',
      ],
      tools: ['Nmap', 'Masscan', 'Netcat', 'Metasploit', 'Hydra'],
    },
    {
      code: 'DOMAIN 04 // INCIDENT RESPONSE',
      badge: 'ARTIFACT TRIAGE',
      title: 'DFIR & Memory Forensics',
      summary:
        'Reconstructing attacker timelines from packet captures, volatile RAM dumps, and disk artifacts to surface injected processes, suspicious network sockets, and persistence mechanisms.',
      signals: [
        'Volatile process tree, DLL & handle anomaly hunting',
        'Disk timeline recovery & lateral movement carving',
        'Structured IOC extraction with Python & CLI pipelines',
      ],
      tools: ['Volatility', 'Autopsy', 'tshark', 'Python'],
    },
    {
      code: 'DOMAIN 05 // WEB APPSEC',
      badge: 'OWASP TOP-10',
      title: 'Application Security',
      summary:
        'Intercepting HTTP(S) traffic, replaying session/JWT flows, fuzzing hidden endpoints, and verifying injection or broken access control flaws alongside parameterized remediation.',
      signals: [
        'IDOR, broken auth & session token tampering verification',
        'Targeted endpoint & parameter fuzzing workflows',
        'Input validation & parameterized-query remediation notes',
      ],
      tools: ['Burp Suite', 'FFUF', 'Gobuster', 'SQLMap'],
    },
  ];

  const LAB_PROJECTS = [
    {
      id: 'soc-siem-triage',
      title: 'SOC SIEM Alert Triage & Detection Lab',
      category: 'SOC / Blue Team',
      year: '2026',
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
      title: 'PCAP Threat Hunting & Traffic Forensics',
      category: 'Network & DFIR',
      year: '2026',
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
      title: 'OWASP Top-10 Web Recon & Interception Lab',
      category: 'AppSec / Offensive',
      year: '2026',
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
      title: 'Hardened Kali Hyprland + Dual-Boot Setup',
      category: 'System Hardening',
      year: '2026',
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
      subtitle: 'Visibility from packet wire to open ports',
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
      subtitle: 'Detecting, triaging & investigating threats',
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
      subtitle: 'Understanding attacker craft to build stronger defense',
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
      subtitle: 'Automation, OS internals & tooling code',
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
      tag: 'Wireshark / tshark',
      readTime: '3 min read',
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
      tag: 'Splunk / Wazuh / Sysmon',
      readTime: '4 min read',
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
      tag: 'Kali / Hyprland / Windows',
      readTime: '3 min read',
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
      tag: 'Nmap / Suricata / Snort',
      readTime: '3 min read',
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
  // 2. Web Audio Synthesizer (Subtle UI SFX & Optional Midnight Lo-Fi Jazz)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.jazzGain = null;
      this.sfxEnabled = !prefersReducedMotion;
      this.jazzEnabled = false;
      this.jazzTimer = null;
      this.chordIndex = 0;
      this.unlocked = false;
    }

    unlock() {
      this.unlocked = true;
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    ensureContext() {
      if (!this.unlocked) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.78;
        this.masterGain.connect(this.ctx.destination);

        this.jazzGain = this.ctx.createGain();
        this.jazzGain.gain.value = 0.085;
        this.jazzGain.connect(this.masterGain);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playHover() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.024, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.055);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playClick() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.055);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.052, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.078);
    }

    playKeystroke() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280 + Math.random() * 140, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.025);
      gain.gain.setValueAtTime(0.02, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.03);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.034);
    }

    playDrawerToggle(open) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      const now = ctx.currentTime;
      const freqs = open ? [392, 523.25, 659.25] : [659.25, 523.25, 392];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.035;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.034, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.13);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.14);
      });
    }

    startJazz() {
      this.unlock();
      const ctx = this.ensureContext();
      if (!ctx || !this.jazzGain || this.jazzEnabled) return;
      this.jazzEnabled = true;

      const progression = [
        { bass: 87.31, notes: [174.61, 220.0, 261.63, 329.63, 392.0] },
        { bass: 82.41, notes: [164.81, 196.0, 246.94, 293.66, 369.99] },
        { bass: 73.42, notes: [146.83, 174.61, 220.0, 261.63, 329.63] },
        { bass: 65.41, notes: [130.81, 164.81, 196.0, 246.94, 293.66] },
        { bass: 116.54, notes: [174.61, 220.0, 293.66, 349.23] },
        { bass: 110.0, notes: [138.59, 196.0, 261.63, 311.13] },
      ];

      const playBar = () => {
        if (!this.jazzEnabled || !this.ctx || !this.jazzGain) return;
        const now = this.ctx.currentTime;
        const chord = progression[this.chordIndex % progression.length];
        this.chordIndex++;

        this.triggerBass(chord.bass, now, 1.9);
        this.triggerBass(chord.bass * 1.498, now + 2.0, 1.15);
        chord.notes.forEach((freq, i) => {
          this.triggerRhodes(freq, now + i * 0.065, 3.15, 0.28);
        });
        if (this.chordIndex % 2 === 0) {
          this.triggerRhodes(chord.notes[chord.notes.length - 1] * 1.5, now + 1.65, 1.25, 0.14);
        }
      };

      playBar();
      this.jazzTimer = window.setInterval(playBar, 3200);
    }

    stopJazz() {
      this.jazzEnabled = false;
      if (this.jazzTimer !== null) {
        clearInterval(this.jazzTimer);
        this.jazzTimer = null;
      }
    }

    triggerRhodes(freq, startTime, duration, level) {
      if (!this.ctx || !this.jazzGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(640, startTime);
      filter.frequency.exponentialRampToValueAtTime(280, startTime + duration);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(level * 0.24, startTime + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.jazzGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.06);
    }

    triggerBass(freq, startTime, duration) {
      if (!this.ctx || !this.jazzGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(0.28, startTime + 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.jazzGain);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }
  }

  const soundEngine = new SoundEngine();
  const unlockAudioOnce = () => {
    soundEngine.unlock();
    window.removeEventListener('pointerdown', unlockAudioOnce);
    window.removeEventListener('keydown', unlockAudioOnce);
  };
  window.addEventListener('pointerdown', unlockAudioOnce, { passive: true });
  window.addEventListener('keydown', unlockAudioOnce, { passive: true });

  // =========================================================================
  // 3. Toast, Copy & Theme Helpers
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
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2600);
  }

  async function copyText(value, btn) {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(value);
      triggerToast(`Copied to clipboard: ${value}`);
      if (btn) {
        const span = btn.querySelector('span');
        if (span) {
          const prev = span.textContent;
          span.textContent = 'Copied!';
          window.setTimeout(() => {
            span.textContent = prev;
          }, 1800);
        }
      }
    } catch {
      window.prompt('Copy value:', value);
    }
  }

  function setTheme(nextTheme) {
    const resolved = nextTheme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    try {
      localStorage.setItem('epg_portfolio_theme', resolved);
    } catch {
      // Ignore storage failures
    }
    return resolved;
  }

  try {
    const savedTheme = localStorage.getItem('epg_portfolio_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
  } catch {
    // Ignore storage failures
  }

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  themeToggleBtn?.addEventListener('click', () => {
    soundEngine.playClick();
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    setTheme(next);
    triggerToast(`Theme: ${next === 'light' ? 'Swiss-Grid Light' : 'Obsidian Dark'}`);
  });

  // =========================================================================
  // 4. Live Coimbatore IST & UTC Dual Clocks
  // =========================================================================
  const navClock = document.getElementById('navClock');
  const digitalClock = document.getElementById('digitalClock');
  const utcClockBadge = document.getElementById('utcClockBadge');

  function updateClocks() {
    const now = new Date();
    const istShort = now.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const istFull = now.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const utcShort = now.toLocaleTimeString('en-GB', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    if (navClock) navClock.textContent = `CBE ${istShort} · UTC ${utcShort}`;
    if (digitalClock) digitalClock.textContent = istFull;
    if (utcClockBadge) utcClockBadge.textContent = `UTC ${utcShort}`;
  }
  updateClocks();
  window.setInterval(updateClocks, 1000);

  // =========================================================================
  // 5. ZoopText Rolling Character Hydration
  // =========================================================================
  document.querySelectorAll('.zoop-target').forEach((el) => {
    const label = el.textContent.trim();
    if (!label) return;
    const chars = label.split('').map((ch) => (ch === ' ' ? '\u00A0' : ch));

    const buildLayer = (extraClass) => {
      const layer = document.createElement('span');
      layer.className = `zoop-layer ${extraClass}`;
      layer.setAttribute('aria-hidden', 'true');
      chars.forEach((ch, idx) => {
        const span = document.createElement('span');
        span.className = 'zoop-char';
        span.style.setProperty('--char-i', String(idx));
        span.textContent = ch;
        layer.appendChild(span);
      });
      return layer;
    };

    el.classList.add('zoop-link');
    el.textContent = '';
    el.appendChild(buildLayer('zoop-layer-top'));
    el.appendChild(buildLayer('zoop-layer-accent'));

    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = label;
    el.appendChild(sr);

    el.addEventListener('mouseenter', () => soundEngine.playHover());
  });

  // =========================================================================
  // 6. Fluid Kinetic Typography (Gaussian 60fps Wave on Hero & Headings)
  // =========================================================================
  if (!prefersReducedMotion && canHoverDesktop) {
    document.querySelectorAll('.fluid-kinetic').forEach((container) => {
      const text = container.textContent.trim();
      const radius = Number(container.getAttribute('data-radius')) || 120;
      const strength = Number(container.getAttribute('data-strength')) || 1;
      const isGoldBase = container.classList.contains('gold-italic');

      const charSpans = [];
      container.setAttribute('aria-label', text);
      container.textContent = '';

      const words = text.split(' ');
      words.forEach((word, wIdx) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'fluid-kinetic-word';
        wordSpan.setAttribute('aria-hidden', 'true');
        word.split('').forEach((ch) => {
          const chSpan = document.createElement('span');
          chSpan.className = 'fluid-kinetic-char';
          chSpan.textContent = ch;
          wordSpan.appendChild(chSpan);
          charSpans.push(chSpan);
        });
        container.appendChild(wordSpan);
        if (wIdx < words.length - 1) {
          container.appendChild(document.createTextNode(' '));
        }
      });

      const weights = new Array(charSpans.length).fill(0);
      const glows = new Array(charSpans.length).fill(0);
      const pointer = { x: -9999, y: -9999, active: false };
      const smooth = { x: -9999, y: -9999, init: false };
      const sigma = Math.max(28, radius * 0.44);
      const twoSigmaSq = 2 * sigma * sigma;
      let rafId = null;

      const animate = () => {
        if (pointer.active) {
          if (!smooth.init) {
            smooth.x = pointer.x;
            smooth.y = pointer.y;
            smooth.init = true;
          } else {
            smooth.x += (pointer.x - smooth.x) * 0.2;
            smooth.y += (pointer.y - smooth.y) * 0.2;
          }
        } else {
          smooth.init = false;
        }

        let anyMoving = false;
        const isLightTheme = document.documentElement.getAttribute('data-theme') === 'light';

        charSpans.forEach((el, idx) => {
          let target = 0;
          if (pointer.active && smooth.init) {
            const rect = el.getBoundingClientRect();
            const cx = rect.left + rect.width * 0.5;
            const cy = rect.top + rect.height * 0.5;
            const distSq = (smooth.x - cx) ** 2 + (smooth.y - cy) ** 2;
            target = Math.exp(-distSq / twoSigmaSq);
            if (target < 0.004) target = 0;
          }

          const prevDisp = weights[idx];
          const nextDisp = prevDisp + (target - prevDisp) * 0.13;
          weights[idx] = nextDisp < 0.0012 ? 0 : nextDisp;

          const prevGlow = glows[idx];
          const glowEase = target > prevGlow ? 0.12 : 0.065;
          const nextGlow = prevGlow + (target - prevGlow) * glowEase;
          glows[idx] = nextGlow < 0.0012 ? 0 : nextGlow;

          if (
            Math.abs(nextDisp - prevDisp) > 0.0005 ||
            Math.abs(nextGlow - prevGlow) > 0.0005 ||
            nextDisp > 0.0012 ||
            nextGlow > 0.0012
          ) {
            anyMoving = true;
          }

          const lift = -nextDisp * 5.6 * strength;
          const scale = 1 + nextDisp * 0.08 * strength;
          el.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

          if (nextGlow > 0.0012 && !isLightTheme) {
            const g = Math.min(1, nextGlow);
            if (isGoldBase) {
              const r = Math.round(222 + (255 - 222) * g);
              const gr = Math.round(200 + (246 - 200) * g);
              const b = Math.round(159 + (226 - 159) * g);
              el.style.color = `rgb(${r}, ${gr}, ${b})`;
            } else {
              const r = Math.round(244 + (255 - 244) * g);
              const gr = Math.round(239 + (232 - 239) * g);
              const b = Math.round(232 + (186 - 232) * g);
              el.style.color = `rgb(${r}, ${gr}, ${b})`;
            }
            el.style.textShadow = `0 0 ${(8 + g * 12).toFixed(1)}px rgba(255, 236, 188, ${(g * 0.55).toFixed(3)})`;
          } else {
            el.style.color = '';
            el.style.textShadow = '';
          }
        });

        if (pointer.active || anyMoving) {
          rafId = requestAnimationFrame(animate);
        } else {
          rafId = null;
        }
      };

      const startLoop = () => {
        if (rafId === null) rafId = requestAnimationFrame(animate);
      };

      window.addEventListener(
        'mousemove',
        (e) => {
          const rect = container.getBoundingClientRect();
          const pad = radius * 1.15;
          const inside =
            e.clientX >= rect.left - pad &&
            e.clientX <= rect.right + pad &&
            e.clientY >= rect.top - pad &&
            e.clientY <= rect.bottom + pad;
          if (inside) {
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.active = true;
            startLoop();
          } else if (pointer.active) {
            pointer.active = false;
            startLoop();
          }
        },
        { passive: true }
      );

      document.addEventListener('mouseleave', () => {
        if (pointer.active) {
          pointer.active = false;
          startLoop();
        }
      });
    });
  }

  // =========================================================================
  // 7. Architectural Precision Reticle Cursor
  // =========================================================================
  const cursorLayer = document.getElementById('customCursorLayer');
  const cursorReticle = document.getElementById('cursorReticle');
  const cursorDiamond = document.getElementById('cursorDiamond');

  if (cursorLayer && cursorReticle && cursorDiamond && isFinePointer && !prefersReducedMotion) {
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: target.x, y: target.y };
    let prevX = target.x;
    let tilt = 0;

    window.addEventListener(
      'mousemove',
      (e) => {
        target.x = e.clientX;
        target.y = e.clientY;
        cursorLayer.classList.add('is-visible');
        cursorDiamond.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      },
      { passive: true }
    );

    window.addEventListener('mousedown', () => {
      cursorReticle.classList.add('is-pressed');
      cursorDiamond.classList.add('is-pressed');
    });

    window.addEventListener('mouseup', () => {
      cursorReticle.classList.remove('is-pressed');
      cursorDiamond.classList.remove('is-pressed');
    });

    document.addEventListener('mouseleave', () => {
      cursorLayer.classList.remove('is-visible');
    });

    document.addEventListener('mouseover', (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      if (el.closest('.fluid-kinetic, .zoop-link')) {
        cursorReticle.classList.add('is-text-focus');
        cursorReticle.classList.remove('is-hovered');
      } else if (el.closest('.hoverable, a, button, input, .spotlight-card')) {
        cursorReticle.classList.add('is-hovered');
        cursorDiamond.classList.add('is-hovered');
        cursorReticle.classList.remove('is-text-focus');
      }
    });

    document.addEventListener('mouseout', (e) => {
      const el = e.target;
      if (!(el instanceof HTMLElement)) return;
      if (el.closest('.fluid-kinetic, .zoop-link, .hoverable, a, button, input, .spotlight-card')) {
        cursorReticle.classList.remove('is-hovered', 'is-text-focus');
        cursorDiamond.classList.remove('is-hovered');
      }
    });

    const tickCursor = () => {
      pos.x += (target.x - pos.x) * 0.19;
      pos.y += (target.y - pos.y) * 0.19;
      const vx = pos.x - prevX;
      prevX = pos.x;
      const desiredTilt = Math.max(-8, Math.min(8, vx * 0.42));
      tilt += (desiredTilt - tilt) * 0.16;
      cursorReticle.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);
  }

  // =========================================================================
  // 8. Subtle 2D Architectural Dust & Telemetry Canvas
  // =========================================================================
  const bgCanvas = document.getElementById('bgCanvas');
  if (bgCanvas && !prefersReducedMotion) {
    const ctx = bgCanvas.getContext('2d');
    let width = (bgCanvas.width = window.innerWidth);
    let height = (bgCanvas.height = window.innerHeight);
    let particles = [];
    const mouse = { x: -1000, y: -1000 };
    let scrollVelocity = 0;

    function initParticles() {
      particles = [];
      const count = Math.min(Math.floor((width * height) / 28000), 46);
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          r: Math.random() * 1.4 + 0.7,
          gold: Math.random() > 0.35,
        });
      }
    }

    initParticles();
    window.addEventListener(
      'resize',
      () => {
        width = bgCanvas.width = window.innerWidth;
        height = bgCanvas.height = window.innerHeight;
        initParticles();
      },
      { passive: true }
    );

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );

    let lastScroll = window.scrollY;
    window.addEventListener(
      'scroll',
      () => {
        const cur = window.scrollY;
        scrollVelocity = cur - lastScroll;
        lastScroll = cur;
      },
      { passive: true }
    );

    function drawCanvas() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      scrollVelocity *= 0.9;
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy - scrollVelocity * 0.16;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 95) {
          const force = (95 - dist) / 95;
          p.x -= (dx / dist) * force * 1.4;
          p.y -= (dy / dist) * force * 1.4;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? isLight
            ? 'rgba(147, 106, 40, 0.24)'
            : 'rgba(222, 200, 159, 0.34)'
          : isLight
            ? 'rgba(25, 20, 16, 0.12)'
            : 'rgba(255, 255, 255, 0.16)';
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const d2 = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (d2 < 115) {
            const alpha = (1 - d2 / 115) * (isLight ? 0.08 : 0.11);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(185, 138, 61, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.65;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawCanvas);
    }
    requestAnimationFrame(drawCanvas);
  }

  // =========================================================================
  // 9. Spotlight Card Cursor Glow & Magnetic Targets (Pure 2D)
  // =========================================================================
  if (canHoverDesktop) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--mouse-x', '-500px');
        card.style.setProperty('--mouse-y', '-500px');
      });
    });

    document.querySelectorAll('.magnetic-target').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.2;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  // =========================================================================
  // 10. Scroll Progress, Header State, Chapter Rail & Editorial Veil
  // =========================================================================
  const progressBar = document.getElementById('progressBar');
  const navbar = document.getElementById('navbar');
  const glow1 = document.getElementById('glow1');
  const glow2 = document.getElementById('glow2');
  const transitionVeil = document.getElementById('transitionVeil');
  const chapterIds = ['hero', 'telemetry', 'domains', 'labs', 'arsenal', 'contact'];
  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const railPips = Array.from(document.querySelectorAll('.rail-pip'));
  const railPrevBtn = document.getElementById('railPrevBtn');
  const railNextBtn = document.getElementById('railNextBtn');
  let activeChapterIdx = 0;

  function jumpToChapter(id) {
    const targetEl = document.getElementById(id);
    if (!targetEl) return;
    soundEngine.playClick();

    if (transitionVeil && !prefersReducedMotion) {
      transitionVeil.classList.add('is-active');
      window.setTimeout(() => {
        targetEl.scrollIntoView({ behavior: 'smooth' });
        window.setTimeout(() => transitionVeil.classList.remove('is-active'), 420);
      }, 80);
    } else {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }

  document.querySelectorAll('[data-chapter-jump], .nav-item').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('data-chapter-jump') || link.getAttribute('data-chapter');
      if (id) {
        e.preventDefault();
        jumpToChapter(id);
      }
    });
  });

  railPips.forEach((pip) => {
    pip.addEventListener('click', () => {
      const id = pip.getAttribute('data-rail-target');
      if (id) jumpToChapter(id);
    });
  });

  railPrevBtn?.addEventListener('click', () => {
    if (activeChapterIdx > 0) jumpToChapter(chapterIds[activeChapterIdx - 1]);
  });

  railNextBtn?.addEventListener('click', () => {
    if (activeChapterIdx < chapterIds.length - 1) jumpToChapter(chapterIds[activeChapterIdx + 1]);
  });

  function onScrollUpdate() {
    const y = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (y / docHeight) * 100)}%`;
    }
    navbar?.classList.toggle('is-scrolled', y > 40);
    if (glow1) glow1.style.transform = `translate3d(0, ${y * -0.08}px, 0)`;
    if (glow2) glow2.style.transform = `translate3d(0, ${y * 0.06}px, 0)`;

    const probe = y + window.innerHeight * 0.38;
    let foundIdx = 0;
    for (let i = chapterIds.length - 1; i >= 0; i--) {
      const sec = document.getElementById(chapterIds[i]);
      if (sec && sec.offsetTop <= probe) {
        foundIdx = i;
        break;
      }
    }
    activeChapterIdx = foundIdx;
    const activeId = chapterIds[foundIdx];

    navItems.forEach((item) => {
      item.classList.toggle('active', item.getAttribute('data-chapter') === activeId);
    });
    railPips.forEach((pip) => {
      pip.classList.toggle('is-active', pip.getAttribute('data-rail-target') === activeId);
    });
    if (railPrevBtn) railPrevBtn.disabled = foundIdx === 0;
    if (railNextBtn) railNextBtn.disabled = foundIdx === chapterIds.length - 1;
  }

  window.addEventListener('scroll', onScrollUpdate, { passive: true });
  onScrollUpdate();

  // Scroll Help Popover & Mobile Menu
  const scrollHelpBtn = document.getElementById('scrollHelpBtn');
  const scrollHelpPopover = document.getElementById('scrollHelpPopover');
  const scrollHelpClose = document.getElementById('scrollHelpClose');

  scrollHelpBtn?.addEventListener('click', () => {
    soundEngine.playClick();
    if (!scrollHelpPopover) return;
    const isHidden = scrollHelpPopover.hasAttribute('hidden');
    if (isHidden) {
      scrollHelpPopover.removeAttribute('hidden');
      scrollHelpBtn.setAttribute('aria-expanded', 'true');
    } else {
      scrollHelpPopover.setAttribute('hidden', '');
      scrollHelpBtn.setAttribute('aria-expanded', 'false');
    }
  });

  scrollHelpClose?.addEventListener('click', () => {
    scrollHelpPopover?.setAttribute('hidden', '');
    scrollHelpBtn?.setAttribute('aria-expanded', 'false');
  });

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  menuToggle?.addEventListener('click', () => {
    soundEngine.playClick();
    const isOpen = navLinks?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(isOpen)));
  });
  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  // =========================================================================
  // 11. Five Security Domains Interactive Inspector
  // =========================================================================
  const domainRows = document.querySelectorAll('#domainsList .hairline-row');
  const domCode = document.getElementById('domainInspectorCode');
  const domBadge = document.getElementById('domainInspectorBadge');
  const domTitle = document.getElementById('domainInspectorTitle');
  const domSummary = document.getElementById('domainInspectorSummary');
  const domSignals = document.getElementById('domainInspectorSignals');
  const domTools = document.getElementById('domainInspectorTools');

  function selectDomain(idx) {
    const data = DOMAINS_DETAIL[idx];
    if (!data) return;
    domainRows.forEach((row) => {
      row.classList.toggle('is-focused-domain', Number(row.getAttribute('data-domain-idx')) === idx);
    });
    if (domCode) domCode.textContent = data.code;
    if (domBadge) domBadge.textContent = data.badge;
    if (domTitle) domTitle.textContent = data.title;
    if (domSummary) domSummary.textContent = data.summary;
    if (domSignals) {
      domSignals.innerHTML = '';
      data.signals.forEach((sig) => {
        const li = document.createElement('li');
        li.textContent = sig;
        domSignals.appendChild(li);
      });
    }
    if (domTools) {
      domTools.innerHTML = '';
      data.tools.forEach((tool) => {
        const span = document.createElement('span');
        span.className = 'tool-pill';
        span.textContent = tool;
        domTools.appendChild(span);
      });
    }
  }

  domainRows.forEach((row) => {
    const idx = Number(row.getAttribute('data-domain-idx'));
    row.addEventListener('mouseenter', () => {
      soundEngine.playHover();
      selectDomain(idx);
    });
    row.addEventListener('click', () => {
      soundEngine.playClick();
      selectDomain(idx);
    });
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        soundEngine.playClick();
        selectDomain(idx);
      }
    });
  });

  // =========================================================================
  // 12. Security Labs Filter & Case Study / Core Dump Modals
  // =========================================================================
  const labFilterBtns = document.querySelectorAll('#labFilterRow .editorial-chip');
  const labCards = document.querySelectorAll('#labsGrid .project-card');

  labFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      labFilterBtns.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      const filter = btn.getAttribute('data-filter');

      labCards.forEach((card) => {
        const cat = card.getAttribute('data-category');
        if (filter === 'All' || cat === filter) {
          card.classList.remove('is-hidden');
        } else {
          card.classList.add('is-hidden');
        }
      });
    });
  });

  const detailModalBackdrop = document.getElementById('detailModalBackdrop');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');

  function closeDetailModal() {
    detailModalBackdrop?.setAttribute('hidden', '');
  }

  function openLabModal(labId) {
    const lab = LAB_PROJECTS.find((p) => p.id === labId);
    if (!lab || !detailModalBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    modalKicker.textContent = `${lab.category} · ${lab.year}`;
    modalTitle.textContent = lab.title;

    modalBody.innerHTML = '';
    const sum = document.createElement('p');
    sum.className = 'modal-summary';
    sum.textContent = lab.summary;
    modalBody.appendChild(sum);

    const h4 = document.createElement('h4');
    h4.textContent = 'Key Takeaways';
    modalBody.appendChild(h4);

    const ul = document.createElement('ul');
    ul.className = 'modal-list';
    lab.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    modalBody.appendChild(ul);

    const h4Stack = document.createElement('h4');
    h4Stack.textContent = 'Tooling & Stack';
    modalBody.appendChild(h4Stack);

    const stackWrap = document.createElement('div');
    stackWrap.className = 'arsenal-tags-wrap';
    lab.stack.forEach((tech) => {
      const pill = document.createElement('span');
      pill.className = 'tool-pill';
      pill.textContent = tech;
      stackWrap.appendChild(pill);
    });
    modalBody.appendChild(stackWrap);

    detailModalBackdrop.removeAttribute('hidden');
  }

  function openDumpModal(dumpId) {
    const dump = CORE_DUMP_ENTRIES.find((d) => d.id === dumpId);
    if (!dump || !detailModalBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    modalKicker.textContent = `${dump.code} · ${dump.readTime}`;
    modalTitle.textContent = dump.title;

    modalBody.innerHTML = '';
    const prose = document.createElement('div');
    prose.className = 'modal-prose';
    dump.content.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      prose.appendChild(p);
    });
    modalBody.appendChild(prose);

    const h4 = document.createElement('h4');
    h4.textContent = 'Analyst Commands';
    modalBody.appendChild(h4);

    const codeBox = document.createElement('div');
    codeBox.className = 'modal-code-box';
    dump.commands.forEach((cmd) => {
      const row = document.createElement('div');
      row.className = 'modal-cmd-row';

      const code = document.createElement('code');
      code.textContent = `$ ${cmd}`;
      row.appendChild(code);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'modal-cmd-copy hoverable';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', () => copyText(cmd, copyBtn));
      row.appendChild(copyBtn);

      codeBox.appendChild(row);
    });
    modalBody.appendChild(codeBox);

    detailModalBackdrop.removeAttribute('hidden');
  }

  labCards.forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-lab-id');
      if (id) openLabModal(id);
    });
  });

  document.querySelectorAll('#coreDumpList .editorial-lab-row').forEach((row) => {
    const open = () => {
      const id = row.getAttribute('data-dump-id');
      if (id) openDumpModal(id);
    };
    row.addEventListener('click', open);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  modalCloseBtn?.addEventListener('click', () => {
    soundEngine.playClick();
    closeDetailModal();
  });
  detailModalBackdrop?.addEventListener('click', (e) => {
    if (e.target === detailModalBackdrop) closeDetailModal();
  });

  // =========================================================================
  // 13. Defense Arsenal Zone Filter & Live Tool Inspector
  // =========================================================================
  const arsenalTabs = document.querySelectorAll('#arsenalZoneTabs .editorial-chip');
  const arsenalToolsGrid = document.getElementById('arsenalToolsGrid');
  const arsenalGroupLabel = document.getElementById('arsenalGroupLabel');
  const arsenalHoverCaption = document.getElementById('arsenalHoverCaption');

  function renderArsenalZone(zoneName) {
    if (!arsenalToolsGrid || !arsenalGroupLabel || !arsenalHoverCaption) return;
    arsenalToolsGrid.innerHTML = '';

    let items = [];
    if (zoneName === 'All') {
      arsenalGroupLabel.textContent = 'COMPLETE CYBERSECURITY ARSENAL // 27 TOOLS';
      arsenalHoverCaption.textContent =
        'All 27 defensive, offensive, forensics & systems tools — hover or tap any pill to inspect its role.';
      SKILL_GROUPS.forEach((g) => {
        g.items.forEach((item) => items.push({ ...item, group: g.category }));
      });
    } else {
      const group = SKILL_GROUPS.find((g) => g.category === zoneName) || SKILL_GROUPS[0];
      arsenalGroupLabel.textContent = `${group.category.toUpperCase()} // LIVE INSPECTOR`;
      arsenalHoverCaption.textContent = `${group.subtitle} — hover or tap any tool to inspect its operational role.`;
      items = group.items.map((item) => ({ ...item, group: group.category }));
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-pill hoverable';
      btn.textContent = item.name;
      const inspect = () => {
        arsenalToolsGrid.querySelectorAll('.tool-pill').forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        arsenalHoverCaption.textContent = `${item.name} (${item.group}) — ${item.role}`;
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

  arsenalTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      arsenalTabs.forEach((t) => t.classList.remove('is-selected'));
      tab.classList.add('is-selected');
      renderArsenalZone(tab.getAttribute('data-zone') || 'Network & Recon');
    });
  });
  renderArsenalZone('Network & Recon');

  // =========================================================================
  // 14. Bento Terminal & Slide-Up Kali Drawer (Shared Command Engine)
  // =========================================================================
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalInput = document.getElementById('terminalInput');
  const terminalSubmitBtn = document.getElementById('terminalSubmitBtn');
  const termTabBtns = document.querySelectorAll('.term-tab-btn');

  const BENTO_TABS = {
    profile: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">whoami --verbose</span></div>
<div class="term-response text-gold">
  [IDENTITY] : ${PROFILE.name} (@${PROFILE.handle})<br />
  [COLLEGE]  : ${PROFILE.institution}<br />
  [FOCUS]    : SOC Triage · Network Forensics · VAPT · DFIR · AppSec<br />
  [ENV]      : ${PROFILE.osPrimary} + ${PROFILE.osSecondary}<br />
  [LOCATION] : ${PROFILE.location} (${PROFILE.timezone})<br />
  [STATUS]   : ${PROFILE.availability}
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
  Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux<br />
  Compositor : Hyprland (Wayland Tiling) | Dual-Boot : Windows 11<br />
  Posture &nbsp;&nbsp;&nbsp;: Practical lab hours, PCAP forensics &amp; SIEM rule tuning
</div>`,
    contact: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">netstat --direct-reach</span></div>
<div class="term-response">
  &gt; Email &nbsp;&nbsp;&nbsp;: ${PROFILE.email}<br />
  &gt; Phone &nbsp;&nbsp;&nbsp;: ${PROFILE.phone} (Voice &amp; WhatsApp)<br />
  &gt; GitHub &nbsp;&nbsp;: ${PROFILE.github}<br />
  &gt; LinkedIn : ${PROFILE.linkedin}
</div>`,
  };

  termTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      termTabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.getAttribute('data-tab');
      if (key && BENTO_TABS[key] && terminalOutput) {
        terminalOutput.innerHTML = BENTO_TABS[key];
        terminalOutput.scrollTop = terminalOutput.scrollHeight;
      }
    });
  });

  function getCommandLines(rawCmd) {
    const lower = rawCmd.trim().toLowerCase();
    if (lower === 'help') {
      return [
        { kind: 'accent', text: 'Available commands:' },
        { kind: 'out', text: '  whoami              - Profile, college, OS setup & availability' },
        { kind: 'out', text: '  nmap                - Simulated security focus & open skill ports scan' },
        { kind: 'out', text: '  cat skills.txt      - Print complete 27-tool cybersecurity arsenal' },
        { kind: 'out', text: '  cat projects.json   - Output engineered security labs JSON' },
        { kind: 'out', text: '  uname -a            - Kali Hyprland + Windows dual-boot telemetry' },
        { kind: 'out', text: '  phone | email       - Direct contact coordinates' },
        { kind: 'out', text: '  theme <light|dark>  - Switch Swiss-Grid Light / Obsidian Dark theme' },
        { kind: 'out', text: '  jazz <on|off>       - Toggle ambient lo-fi jazz audio' },
        { kind: 'out', text: '  clear | exit        - Clear buffer or close terminal drawer' },
      ];
    }
    if (lower === 'whoami') {
      return [
        { kind: 'accent', text: `${PROFILE.name} (@${PROFILE.handle})` },
        { kind: 'out', text: `Role     : ${PROFILE.headline}` },
        { kind: 'out', text: `College  : ${PROFILE.institution}` },
        { kind: 'out', text: `Location : ${PROFILE.location} (${PROFILE.timezone})` },
        { kind: 'out', text: `OS       : ${PROFILE.osPrimary} + ${PROFILE.osSecondary}` },
        { kind: 'out', text: `Email    : ${PROFILE.email}` },
        { kind: 'accent', text: `Status   : ${PROFILE.availability}` },
      ];
    }
    if (lower.startsWith('nmap')) {
      return [
        { kind: 'accent', text: 'Starting Nmap 7.95 ( https://nmap.org ) at IST' },
        { kind: 'out', text: 'Nmap scan report for ebenezer-paul.sec (127.0.0.1)' },
        { kind: 'out', text: 'PORT     STATE SERVICE         FOCUS_AREA' },
        { kind: 'out', text: '22/tcp   open  ssh-hardening   Kali Hyprland & Dual-Boot Ops' },
        { kind: 'out', text: '80/tcp   open  appsec-http     OWASP Top-10 / Burp Suite / FFUF' },
        { kind: 'out', text: '443/tcp  open  net-sec-tls     Wireshark / tshark / Wi-Fi Audit' },
        { kind: 'out', text: '514/udp  open  soc-syslog      Splunk / Wazuh / Sysmon Triage' },
        { kind: 'out', text: '8080/tcp open  dfir-forensics  Autopsy / Volatility / Memory Lab' },
        { kind: 'accent', text: 'Nmap done: 1 IP address (1 host up) — ready for Security Analyst internships.' },
      ];
    }
    if (lower === 'cat skills.txt' || lower === 'skills') {
      const lines = [{ kind: 'accent', text: '# === EBENEZER PAUL G // CYBERSECURITY ARSENAL ===' }];
      SKILL_GROUPS.forEach((g) => {
        lines.push({ kind: 'accent', text: `[${g.category}]` });
        lines.push({ kind: 'out', text: '  ' + g.items.map((i) => i.name).join(' · ') });
      });
      return lines;
    }
    if (lower === 'cat projects.json' || lower === 'labs' || lower === 'projects') {
      const payload = LAB_PROJECTS.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        stack: p.stack,
      }));
      return JSON.stringify(payload, null, 2)
        .split('\n')
        .map((line) => ({ kind: 'out', text: line }));
    }
    if (lower === 'uname -a') {
      return [
        {
          kind: 'out',
          text: 'Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Dual-Boot: Windows 11)',
        },
      ];
    }
    if (lower === 'phone') {
      return [{ kind: 'accent', text: `Direct Phone & WhatsApp: ${PROFILE.phone}` }];
    }
    if (lower === 'email') {
      return [{ kind: 'accent', text: `Direct Email: ${PROFILE.email}` }];
    }
    if (lower === 'theme light' || lower === 'theme dark') {
      const next = setTheme(lower.endsWith('light') ? 'light' : 'dark');
      return [{ kind: 'accent', text: `Theme switched to '${next}'.` }];
    }
    if (lower === 'jazz on' || lower === 'jazz off') {
      const wantOn = lower.endsWith('on');
      if (wantOn && !soundEngine.jazzEnabled) {
        soundEngine.startJazz();
        syncAudioUI();
      } else if (!wantOn && soundEngine.jazzEnabled) {
        soundEngine.stopJazz();
        syncAudioUI();
      }
      return [{ kind: 'accent', text: `Ambient lo-fi jazz ${wantOn ? 'enabled' : 'muted'}.` }];
    }
    return [{ kind: 'error', text: `zsh: command not found: ${rawCmd}. Type 'help' for commands.` }];
  }

  // Bento inline terminal
  function runBentoCmd(raw) {
    const cmd = raw.trim();
    if (!cmd || !terminalOutput) return;
    const lower = cmd.toLowerCase();
    if (lower === 'clear') {
      terminalOutput.innerHTML = `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="text-gold">Console cleared. Type 'help'.</span></div>`;
      return;
    }
    const cmdLine = document.createElement('div');
    cmdLine.className = 'term-line';
    cmdLine.innerHTML = `<span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd"></span>`;
    cmdLine.querySelector('.term-cmd').textContent = cmd;
    terminalOutput.appendChild(cmdLine);

    const outWrap = document.createElement('div');
    outWrap.className = 'term-response';
    getCommandLines(cmd).forEach((entry) => {
      const pre = document.createElement('div');
      if (entry.kind === 'accent') pre.className = 'text-gold';
      if (entry.kind === 'error') pre.style.color = '#f87171';
      pre.textContent = entry.text;
      outWrap.appendChild(pre);
    });
    terminalOutput.appendChild(outWrap);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalInput?.addEventListener('keydown', (e) => {
    soundEngine.playKeystroke();
    if (e.key === 'Enter') {
      runBentoCmd(terminalInput.value);
      terminalInput.value = '';
    }
  });
  terminalSubmitBtn?.addEventListener('click', () => {
    if (terminalInput) {
      runBentoCmd(terminalInput.value);
      terminalInput.value = '';
    }
  });

  // Slide-Up Persistent Terminal Drawer
  const terminalDrawer = document.getElementById('terminalDrawer');
  const drawerToggleBtn = document.getElementById('drawerToggleBtn');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const openDrawerHeroBtn = document.getElementById('openDrawerHeroBtn');
  const drawerTerminalBody = document.getElementById('drawerTerminalBody');
  const drawerTerminalInput = document.getElementById('drawerTerminalInput');
  const drawerHistory = [];
  let drawerHistIdx = -1;
  const AUTOCOMPLETE_CMDS = [
    'help',
    'whoami',
    'nmap',
    'cat skills.txt',
    'cat projects.json',
    'uname -a',
    'phone',
    'email',
    'theme light',
    'theme dark',
    'jazz on',
    'jazz off',
    'clear',
    'exit',
  ];

  function setDrawerOpen(open) {
    if (!terminalDrawer || !drawerToggleBtn) return;
    soundEngine.playDrawerToggle(open);
    if (open) {
      terminalDrawer.removeAttribute('hidden');
      drawerToggleBtn.classList.add('is-active');
      window.setTimeout(() => drawerTerminalInput?.focus(), 60);
    } else {
      terminalDrawer.setAttribute('hidden', '');
      drawerToggleBtn.classList.remove('is-active');
    }
  }

  function runDrawerCmd(raw) {
    const cmd = raw.trim();
    if (!cmd || !drawerTerminalBody) return;
    drawerHistory.unshift(cmd);
    drawerHistIdx = -1;

    const lower = cmd.toLowerCase();
    if (lower === 'clear') {
      drawerTerminalBody.innerHTML = '';
      return;
    }
    if (lower === 'exit') {
      setDrawerOpen(false);
      return;
    }

    const cmdPre = document.createElement('pre');
    cmdPre.className = 'term-line is-cmd';
    cmdPre.textContent = `ebenezer@kali:~$ ${cmd}`;
    drawerTerminalBody.appendChild(cmdPre);

    getCommandLines(cmd).forEach((entry) => {
      const pre = document.createElement('pre');
      pre.className = `term-line is-${entry.kind}`;
      pre.textContent = entry.text;
      drawerTerminalBody.appendChild(pre);
    });
    drawerTerminalBody.scrollTop = drawerTerminalBody.scrollHeight;
  }

  drawerToggleBtn?.addEventListener('click', () => {
    const isHidden = terminalDrawer?.hasAttribute('hidden');
    setDrawerOpen(Boolean(isHidden));
  });
  drawerCloseBtn?.addEventListener('click', () => setDrawerOpen(false));
  openDrawerHeroBtn?.addEventListener('click', () => setDrawerOpen(true));

  document.querySelectorAll('[data-drawer-cmd]').forEach((chip) => {
    chip.addEventListener('click', () => {
      soundEngine.playClick();
      const cmd = chip.getAttribute('data-drawer-cmd');
      if (cmd) runDrawerCmd(cmd);
    });
  });

  drawerTerminalInput?.addEventListener('keydown', (e) => {
    soundEngine.playKeystroke();
    if (e.key === 'Enter') {
      runDrawerCmd(drawerTerminalInput.value);
      drawerTerminalInput.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (drawerHistory.length > 0) {
        drawerHistIdx = Math.min(drawerHistIdx + 1, drawerHistory.length - 1);
        drawerTerminalInput.value = drawerHistory[drawerHistIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (drawerHistIdx > 0) {
        drawerHistIdx--;
        drawerTerminalInput.value = drawerHistory[drawerHistIdx];
      } else {
        drawerHistIdx = -1;
        drawerTerminalInput.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const val = drawerTerminalInput.value.toLowerCase();
      const match = AUTOCOMPLETE_CMDS.find((c) => c.startsWith(val));
      if (match) drawerTerminalInput.value = match;
    }
  });

  // =========================================================================
  // 15. Audio Controls (Lo-Fi Jazz & SFX) + Copy Contact Actions
  // =========================================================================
  const jazzToggleBtn = document.getElementById('jazzToggleBtn');
  const jazzToggleLabel = document.getElementById('jazzToggleLabel');
  const jazzWaveform = document.getElementById('jazzWaveform');
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxToggleLabel = document.getElementById('sfxToggleLabel');

  function syncAudioUI() {
    if (jazzToggleBtn && jazzToggleLabel && jazzWaveform) {
      jazzToggleBtn.classList.toggle('is-active', soundEngine.jazzEnabled);
      jazzToggleLabel.textContent = soundEngine.jazzEnabled ? 'Lo-Fi Jazz: ON' : 'Lo-Fi Jazz';
      if (soundEngine.jazzEnabled) {
        jazzWaveform.removeAttribute('hidden');
      } else {
        jazzWaveform.setAttribute('hidden', '');
      }
    }
    if (sfxToggleBtn && sfxToggleLabel) {
      sfxToggleBtn.classList.toggle('is-active', soundEngine.sfxEnabled);
      sfxToggleLabel.textContent = `SFX: ${soundEngine.sfxEnabled ? 'ON' : 'OFF'}`;
    }
  }
  syncAudioUI();

  jazzToggleBtn?.addEventListener('click', () => {
    soundEngine.playClick();
    if (soundEngine.jazzEnabled) {
      soundEngine.stopJazz();
    } else {
      soundEngine.startJazz();
    }
    syncAudioUI();
  });

  sfxToggleBtn?.addEventListener('click', () => {
    soundEngine.sfxEnabled = !soundEngine.sfxEnabled;
    if (soundEngine.sfxEnabled) soundEngine.playClick();
    syncAudioUI();
  });

  document.getElementById('copyEmailHeroBtn')?.addEventListener('click', (e) => {
    copyText(PROFILE.email, e.currentTarget);
  });
  document.getElementById('copyEmailMainBtn')?.addEventListener('click', (e) => {
    copyText(PROFILE.email, e.currentTarget);
  });
  document.getElementById('copyPhoneMainBtn')?.addEventListener('click', (e) => {
    copyText(PROFILE.phone, e.currentTarget);
  });

  // =========================================================================
  // 16. Command Palette (Cmd/Ctrl + K) & Global Keyboard Shortcuts
  // =========================================================================
  const cmdBackdrop = document.getElementById('cmdPaletteBackdrop');
  const cmdPaletteBtn = document.getElementById('cmdPaletteBtn');
  const cmdCloseBtn = document.getElementById('cmdCloseBtn');
  const cmdSearchInput = document.getElementById('cmdSearchInput');
  const cmdResults = document.getElementById('cmdResults');

  const COMMAND_ITEMS = [
    { label: '01 · Jump to Overview', tag: 'SECTION', action: () => jumpToChapter('hero') },
    { label: '02 · Jump to Command Desk & Telemetry', tag: 'SECTION', action: () => jumpToChapter('telemetry') },
    { label: '03 · Jump to Five Security Domains', tag: 'SECTION', action: () => jumpToChapter('domains') },
    { label: '04 · Jump to Engineered Security Labs', tag: 'SECTION', action: () => jumpToChapter('labs') },
    { label: '05 · Jump to Defense Arsenal & Core Dumps', tag: 'SECTION', action: () => jumpToChapter('arsenal') },
    { label: '06 · Jump to Connect & Direct Uplink', tag: 'SECTION', action: () => jumpToChapter('contact') },
    ...LAB_PROJECTS.map((lab) => ({
      label: `Inspect Lab: ${lab.title}`,
      tag: 'CASE STUDY',
      action: () => openLabModal(lab.id),
    })),
    ...CORE_DUMP_ENTRIES.map((dump) => ({
      label: `Read Field Note: ${dump.title}`,
      tag: 'CORE DUMP',
      action: () => openDumpModal(dump.id),
    })),
    {
      label: 'Toggle Interactive Kali Terminal Drawer',
      tag: 'SHELL',
      action: () => setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden'))),
    },
    {
      label: 'Switch Theme (Obsidian Dark / Swiss-Grid Light)',
      tag: 'THEME',
      action: () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'dark';
        setTheme(cur === 'dark' ? 'light' : 'dark');
      },
    },
    { label: `Copy Email (${PROFILE.email})`, tag: 'ACTION', action: () => copyText(PROFILE.email) },
    { label: `Copy Phone (${PROFILE.phone})`, tag: 'ACTION', action: () => copyText(PROFILE.phone) },
    {
      label: 'Open GitHub (@ebenezerpaul10)',
      tag: 'EXTERNAL',
      action: () => window.open(PROFILE.github, '_blank', 'noopener,noreferrer'),
    },
    {
      label: 'Open LinkedIn (ebenezer-paul-dev)',
      tag: 'EXTERNAL',
      action: () => window.open(PROFILE.linkedin, '_blank', 'noopener,noreferrer'),
    },
  ];

  let cmdFiltered = COMMAND_ITEMS;
  let cmdActiveIdx = 0;

  function renderCmdResults(query) {
    if (!cmdResults) return;
    const q = query.trim().toLowerCase();
    cmdFiltered = q
      ? COMMAND_ITEMS.filter(
          (item) => item.label.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q)
        )
      : COMMAND_ITEMS;
    cmdActiveIdx = 0;
    cmdResults.innerHTML = '';

    if (cmdFiltered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'cmd-item';
      empty.textContent = 'No matching commands or labs.';
      cmdResults.appendChild(empty);
      return;
    }

    cmdFiltered.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cmd-item hoverable ${idx === cmdActiveIdx ? 'is-active' : ''}`;
      btn.innerHTML = `<span></span><span class="cmd-item-tag"></span>`;
      btn.children[0].textContent = item.label;
      btn.children[1].textContent = item.tag;
      btn.addEventListener('click', () => {
        closeCmdPalette();
        item.action();
      });
      cmdResults.appendChild(btn);
    });
  }

  function openCmdPalette() {
    if (!cmdBackdrop || !cmdSearchInput) return;
    soundEngine.playClick();
    cmdBackdrop.removeAttribute('hidden');
    cmdSearchInput.value = '';
    renderCmdResults('');
    window.setTimeout(() => cmdSearchInput.focus(), 40);
  }

  function closeCmdPalette() {
    cmdBackdrop?.setAttribute('hidden', '');
  }

  cmdPaletteBtn?.addEventListener('click', openCmdPalette);
  cmdCloseBtn?.addEventListener('click', closeCmdPalette);
  cmdBackdrop?.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) closeCmdPalette();
  });

  cmdSearchInput?.addEventListener('input', () => renderCmdResults(cmdSearchInput.value));
  cmdSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdFiltered.length > 0) {
        cmdActiveIdx = (cmdActiveIdx + 1) % cmdFiltered.length;
        cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => {
          el.classList.toggle('is-active', i === cmdActiveIdx);
        });
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdFiltered.length > 0) {
        cmdActiveIdx = (cmdActiveIdx - 1 + cmdFiltered.length) % cmdFiltered.length;
        cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => {
          el.classList.toggle('is-active', i === cmdActiveIdx);
        });
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = cmdFiltered[cmdActiveIdx];
      if (chosen) {
        closeCmdPalette();
        chosen.action();
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop?.hasAttribute('hidden')) {
        openCmdPalette();
      } else {
        closeCmdPalette();
      }
      return;
    }

    if (e.key === 'Escape') {
      closeCmdPalette();
      closeDetailModal();
      scrollHelpPopover?.setAttribute('hidden', '');
      return;
    }

    const target = e.target;
    if (target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === '`') {
      e.preventDefault();
      setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden')));
    } else if (e.key >= '1' && e.key <= '6') {
      e.preventDefault();
      jumpToChapter(chapterIds[Number(e.key) - 1]);
    } else if (e.key === '?') {
      e.preventDefault();
      scrollHelpBtn?.click();
    }
  });
});
