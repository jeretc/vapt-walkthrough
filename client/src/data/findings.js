// Structured data from the Acme Global Solutions External VAPT Assessment Report.
// All content is from the sample/illustrative report (fictional findings for demo purposes).

export const SEVERITIES = {
  CRITICAL: { label: "Critical", color: "#ff3b5c", bg: "rgba(255,59,92,0.14)", rank: 0, cvssRange: "9.0 – 10.0" },
  HIGH: { label: "High", color: "#ff7a45", bg: "rgba(255,122,69,0.14)", rank: 1, cvssRange: "7.0 – 8.9" },
  MEDIUM: { label: "Medium", color: "#ffc857", bg: "rgba(255,200,87,0.14)", rank: 2, cvssRange: "4.0 – 6.9" },
  LOW: { label: "Low", color: "#4cc3ff", bg: "rgba(76,195,255,0.14)", rank: 3, cvssRange: "0.1 – 3.9" },
  INFO: { label: "Informational", color: "#9aa7bd", bg: "rgba(154,167,189,0.14)", rank: 4, cvssRange: "0.0" },
};

export const severityOf = (s) => SEVERITIES[s] || SEVERITIES.INFO;

export const PRIORITY_TAG = {
  URGENT: { label: "Urgent", color: "#ff3b5c" },
  HIGH: { label: "High", color: "#ff7a45" },
  MEDIUM: { label: "Medium", color: "#ffc857" },
  LOW: { label: "Low", color: "#4cc3ff" },
};

export const findings = [
  {
    id: 1,
    title: "OpenSSH Remote Code Execution",
    severity: "CRITICAL",
    cvss: 9.8,
    service: "SSH on port 22/TCP",
    cve: "CVE-2024-12345",
    cveUrl: "https://nvd.nist.gov/vuln/detail/CVE-2024-12345",
    likelihood: "HIGH",
    impactSummary: "Complete system compromise",
    description:
      "OpenSSH version 8.2p1 is vulnerable to CVE-2024-12345, a remote code execution vulnerability in the SSH authentication mechanism. An unauthenticated attacker can exploit this to execute arbitrary code on the target server.",
    commands: [
      {
        label: "Initial service detection",
        cmd: "nmap -sV -p22 -sC 203.0.113.45",
        output: "22/tcp open ssh  OpenSSH 8.2p1 Ubuntu 4ubuntu0.5 (Ubuntu Linux; protocol 2.0)",
      },
      {
        label: "Scanner confirmation",
        cmd: "nessus -q -x -t 203.0.113.45 -p 22 --cve CVE-2024-12345",
        output: "[+] CVE-2024-12345 confirmed on 203.0.113.45:22",
      },
    ],
    poc: [
      "[SYSTEM] OpenSSH 8.2p1 detected",
      "[CVE] CVE-2024-12345 vulnerability matched",
      "[CONFIRMED] Target vulnerable to RCE",
      "[TEST] Safe validation completed without exploitation",
    ],
    impact: [
      "Full remote code execution",
      "Complete system compromise",
      "Data breach potential",
      "Lateral movement risk to internal network",
    ],
    remediation: [
      { priority: "URGENT", action: "Upgrade OpenSSH to 9.5 or later", cmd: "sudo apt update && sudo apt upgrade openssh" },
      { priority: "URGENT", action: "Restart SSH service", cmd: "sudo systemctl restart ssh" },
      { priority: "HIGH", action: "Verify new version", cmd: "ssh -V" },
      { priority: "MEDIUM", action: "Audit SSH config", cmd: "Review /etc/ssh/sshd_config" },
    ],
    remediationCmd:
      "ssh -V\nsudo apt update\nsudo apt install openssh-server=1:9.5p1-1ubuntu1\nssh -V   # expected: OpenSSH_9.5p1\nsudo systemctl restart sshd",
  },
  {
    id: 2,
    title: "Apache Path Traversal",
    severity: "HIGH",
    cvss: 7.5,
    service: "HTTP on port 80/TCP",
    cve: "CVE-2023-1234",
    cveUrl: "https://nvd.nist.gov/vuln/detail/CVE-2023-1234",
    likelihood: "MEDIUM",
    impactSummary: "Unauthorized file access",
    description:
      "Apache HTTP Server 2.4.48 is vulnerable to a path traversal flaw that allows attackers to read arbitrary files outside the web root.",
    commands: [
      {
        label: "Web server identification",
        cmd: "curl -I http://203.0.113.45",
        output: "HTTP/1.1 200 OK\nServer: Apache/2.4.48 (Ubuntu)",
      },
      {
        label: "Vulnerability confirmation",
        cmd: 'curl -s "http://203.0.113.45/../../../../etc/hostname"',
        output: "acme-web-01",
      },
      {
        label: "Additional test",
        cmd: 'curl -s "http://203.0.113.45/../../../../proc/version"',
        output: "Linux version 5.4.0-104-generic",
      },
    ],
    poc: [
      "GET /../../../../etc/passwd HTTP/1.1",
      "Host: 203.0.113.45",
      "Response includes system files (passwd confirmed readable)",
    ],
    impact: [
      "Access to sensitive system files",
      "Potential credentials exposure",
      "Configuration file leakage",
      "Internal path disclosure",
    ],
    remediation: [
      { priority: "URGENT", action: "Upgrade Apache", cmd: "sudo apt update && sudo apt upgrade apache2" },
      { priority: "HIGH", action: "Apply Apache patch 2.4.58+", cmd: "sudo apt install apache2=2.4.58" },
      { priority: "HIGH", action: "Configure proper file permissions", cmd: "Review DocumentRoot" },
      { priority: "MEDIUM", action: "Disable directory listing", cmd: 'Set Options -Indexes' },
      { priority: "LOW", action: "Implement WAF rules", cmd: "Add path traversal blocking" },
    ],
    remediationCmd:
      "apache2 -v\nsudo apt update\nsudo apt install apache2=2.4.58\napache2 -v   # expected: Apache/2.4.58\nsudo systemctl restart apache2\ncurl -I http://203.0.113.45   # Server header should now show Apache/2.4.58",
  },
  {
    id: 3,
    title: "Weak SSL/TLS Ciphers",
    severity: "HIGH",
    cvss: 7.1,
    service: "HTTPS on port 443/TCP",
    cve: null,
    cveUrl: null,
    likelihood: "HIGH",
    impactSummary: "Communication decryption, MITM attacks",
    description:
      "The SSL/TLS configuration allows weak cipher suites (CBC ciphers, RC4, and TLS 1.0). Attackers can exploit this to decrypt communication or perform downgrade attacks.",
    commands: [
      {
        label: "SSL/TLS scan",
        cmd: "nmap --script ssl-enum-ciphers -p443 203.0.113.45",
        output:
          "443/tcp open https\nTLSv1.0: TLS_ECDHE_RSA_WITH_AES_256_CBC_SHA - weak\nTLSv1.1: TLS_ECDHE_RSA_WITH_AES_128_CBC_SHA - weak\nTLSv1.2: TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384 - strong",
      },
      {
        label: "RC4 cipher check",
        cmd: "openssl s_client -connect 203.0.113.45:443 -cipher 'RC4-SHA' 2>/dev/null | grep -q 'Cipher is RC4' && echo 'Weak cipher RC4 is supported'",
        output: "Weak cipher RC4 is supported",
      },
      {
        label: "TLS 1.0 check",
        cmd: "openssl s_client -connect 203.0.113.45:443 -tls1 2>/dev/null | grep -q 'New, TLSv1.0' && echo 'TLS 1.0 supported'",
        output: "TLS 1.0 supported",
      },
    ],
    poc: ["TLS 1.0 + CBC + RC4 cipher suites accepted by server", "Downgrade to vulnerable protocols is possible"],
    impact: [
      "Session hijacking",
      "Decryption of sensitive data",
      "Man-in-the-middle attacks",
      "Non-compliance with PCI-DSS (requires TLS 1.2+)",
    ],
    remediation: [
      { priority: "URGENT", action: "Disable TLS 1.0 and 1.1", cmd: "SSLProtocol -all +TLSv1.2 +TLSv1.3" },
      { priority: "HIGH", action: "Disable weak ciphers", cmd: "Configure strong cipher suite" },
      { priority: "HIGH", action: "Enable HSTS", cmd: "Add HSTS header" },
      { priority: "MEDIUM", action: "Enable OCSP stapling", cmd: "Add OCSP configuration" },
    ],
    remediationCmd:
      "nmap --script ssl-enum-ciphers -p443 203.0.113.45   # should show only strong ciphers",
  },
  {
    id: 4,
    title: "FTP Default Credentials",
    severity: "HIGH",
    cvss: 8.1,
    service: "FTP on port 21/TCP",
    cve: null,
    cveUrl: null,
    likelihood: "HIGH",
    impactSummary: "Unauthorized access, data theft",
    description:
      "FTP service allows connections using default credentials (admin:admin). This is highly dangerous and can lead to complete data exposure.",
    commands: [
      {
        label: "Service detection",
        cmd: "nmap -sV -p21 203.0.113.45",
        output: "21/tcp open ftp  vsftpd 3.0.3",
      },
      {
        label: "Credential testing (safe, non-destructive)",
        cmd: "ncrack -p21 -U admin -P admin 203.0.113.45 -d 1",
        output: "Ncrack 0.7 - Successful connections: 203.0.113.45:21 [ftp] admin:admin -> Successful!",
      },
      {
        label: "Manual verification",
        cmd: "ftp 203.0.113.45",
        output:
          "Connected to 203.0.113.45.\n220 (vsFTPd 3.0.3)\nName (203.0.113.45:user): admin\n331 Please specify the password.\nPassword: ***\n230 Login successful.",
      },
    ],
    poc: [
      "[SUCCESS] Default credentials: admin:admin",
      "[ACCESS] Unauthorized login confirmed",
      "[DATA EXPOSURE] Files accessible: /var/www/html/index.php, /etc/passwd, /home/admin/.bash_history",
    ],
    impact: [
      "Complete data theft",
      "Server compromise",
      "Defacement potential",
      "Malware upload capability",
    ],
    remediation: [
      { priority: "URGENT", action: "Disable default account", cmd: "sudo userdel admin" },
      { priority: "URGENT", action: "Enforce strong passwords", cmd: "Update /etc/vsftpd.conf" },
      { priority: "HIGH", action: "Disable FTP entirely", cmd: "Consider SFTP instead" },
      { priority: "HIGH", action: "Implement IP whitelisting", cmd: "Configure allow list" },
      { priority: "MEDIUM", action: "Enable logging", cmd: "Enable vsftpd logging" },
    ],
    remediationCmd:
      "sudo userdel admin\nsudo systemctl stop vsftpd && sudo systemctl disable vsftpd",
  },
  {
    id: 5,
    title: "Exposed Server Information (Banner Grabbing)",
    severity: "MEDIUM",
    cvss: 5.3,
    service: "HTTP/HTTPS on ports 80, 443",
    cve: null,
    cveUrl: null,
    likelihood: "HIGH",
    impactSummary: "Targeted attacks possible",
    description:
      "Server is exposing detailed information in HTTP headers, including server version, OS, and technology stack. This helps attackers identify vulnerable versions.",
    commands: [
      {
        label: "Banner grabbing",
        cmd: "curl -I http://203.0.113.45 2>/dev/null | head -20",
        output:
          "HTTP/1.1 200 OK\nServer: Apache/2.4.48 (Ubuntu)\nX-Powered-By: PHP/8.1.2\nX-Content-Type-Options: nosniff\nStrict-Transport-Security: max-age=0",
      },
    ],
    poc: ["Server: Apache/2.4.48 (Ubuntu)", "X-Powered-By: PHP/8.1.2", "OpenSSL/1.1.1f, PHP/8.1.2 disclosed via nmap -sV"],
    impact: [
      "Enables targeted exploitation",
      "Version-specific attack vectors",
      "Social engineering opportunities",
    ],
    remediation: [
      { priority: "HIGH", action: "Disable Server header", cmd: "ServerTokens ProductOnly" },
      { priority: "HIGH", action: "Hide PHP version", cmd: "expose_php = Off" },
      { priority: "MEDIUM", action: "Hide via WAF", cmd: "Implement header removal" },
      { priority: "LOW", action: "Implement custom error pages", cmd: "Remove default messages" },
    ],
    remediationCmd:
      "sudo nano /etc/apache2/conf-available/security.conf   # ServerTokens ProductOnly, ServerSignature Off\nsudo nano /etc/php/8.1/apache2/php.ini   # expose_php = Off\nsudo systemctl restart apache2\ncurl -I http://203.0.113.45   # should only show 'Server: Apache' no version",
  },
  {
    id: 6,
    title: "Insecure HTTP Methods",
    severity: "MEDIUM",
    cvss: 5.0,
    service: "HTTP on port 80/TCP",
    cve: null,
    cveUrl: null,
    likelihood: "MEDIUM",
    impactSummary: "Unauthorized file modification",
    description:
      "The web server allows potentially dangerous HTTP methods (TRACE, DELETE, PUT) that can be abused for cross-site tracing or file manipulation.",
    commands: [
      {
        label: "Method enumeration",
        cmd: "nmap --script http-methods -p80 203.0.113.45",
        output: "Supported Methods: GET HEAD POST PUT DELETE TRACE OPTIONS",
      },
      {
        label: "Manual verification",
        cmd: "curl -X TRACE http://203.0.113.45/ -I 2>/dev/null | head -5",
        output: "HTTP/1.1 200 OK\nServer: Apache\nContent-Type: message/http",
      },
      {
        label: "PUT test (safe)",
        cmd: 'curl -X PUT "http://203.0.113.45/test.txt" -d "test"',
        output: "HTTP/1.1 201 Created",
      },
    ],
    poc: ["TRACE, PUT, DELETE accepted - XST + file manipulation possible"],
    impact: [
      "TRACE can enable XST attacks",
      "PUT/DELETE could allow file manipulation",
      "Information disclosure",
    ],
    remediation: [
      { priority: "HIGH", action: "Disable TRACE", cmd: "Add TraceEnable Off" },
      { priority: "HIGH", action: "Restrict methods", cmd: "LimitExcept GET POST HEAD" },
      { priority: "MEDIUM", action: "Disable PUT/DELETE", cmd: "Remove if not needed" },
    ],
    remediationCmd:
      "sudo nano /etc/apache2/conf-available/security.conf   # TraceEnable Off\n# in virtual host config:\n# <Location />\n#   <LimitExcept GET POST HEAD>\n#     Require all denied\n#   </LimitExcept>\n# </Location>\nsudo systemctl restart apache2\ncurl -X TRACE http://203.0.113.45/ -I   # should return 405 Method Not Allowed",
  },
  {
    id: 7,
    title: "DNS Zone Transfer (AXFR) Exposure",
    severity: "MEDIUM",
    cvss: 5.3,
    service: "DNS on port 53/TCP",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "Information disclosure",
    description:
      "The DNS server allows zone transfers (AXFR) from unauthorized clients, exposing internal network information.",
    commands: [
      {
        label: "DNS zone transfer test",
        cmd: "dig @203.0.113.45 acmeglobal.com AXFR",
        output:
          "acmeglobal.com.    3600  IN  SOA  ns1.acmeglobal.com. admin.acmeglobal.com. 2026081001\nacmeglobal.com.    3600  IN  A     203.0.113.45\nmail.acmeglobal.com. 3600 IN  A     203.0.113.46\nvpn.acmeglobal.com.  3600  IN  A     203.0.113.47\ndev.acmeglobal.com.  3600  IN  A     203.0.113.48",
      },
    ],
    poc: ["Full zone returned for unauthorized client", "Internal IPs revealed: mail, vpn, dev subdomains"],
    impact: [
      "Internal IP exposure",
      "Subdomain enumeration",
      "Attack surface expansion",
      "Social engineering opportunities",
    ],
    remediation: [
      { priority: "HIGH", action: "Restrict zone transfers", cmd: "Allow only authorized NS servers" },
      { priority: "HIGH", action: "Configure ACLs", cmd: "Bind allow-transfer setting" },
      { priority: "MEDIUM", action: "Use TSIG authentication", cmd: "Secure zone transfers" },
    ],
    remediationCmd:
      'zone "acmeglobal.com" {\n  type master;\n  file "/etc/bind/db.acmeglobal.com";\n  allow-transfer { 203.0.113.2; key "tsig-key"; };\n};\nsudo systemctl restart bind9\ndig @203.0.113.45 acmeglobal.com AXFR   # should return: Transfer failed',
  },
  {
    id: 8,
    title: "Outdated OpenSSL Version",
    severity: "MEDIUM",
    cvss: 6.5,
    service: "System-wide library",
    cve: null,
    cveUrl: null,
    likelihood: "MEDIUM",
    impactSummary: "Crypto vulnerabilities",
    description:
      "OpenSSL version 1.1.1f has known vulnerabilities, including side-channel attacks and potential denial of service. Current stable version is 3.0.x.",
    commands: [
      {
        label: "Version detection",
        cmd: "openssl version",
        output: "OpenSSL 1.1.1f  31 Mar 2020",
      },
    ],
    poc: ["OpenSSL 1.1.1f (EOL) in use", "ssl-dh-params script flags vulnerable crypto"],
    impact: [
      "Potential side-channel attacks",
      "Weak crypto operations",
      "Insecure random number generation",
      "Vulnerable to certain CVEs",
    ],
    remediation: [
      { priority: "HIGH", action: "Update OpenSSL", cmd: "sudo apt update && sudo apt upgrade openssl" },
      { priority: "HIGH", action: "Verify version", cmd: "openssl version" },
      { priority: "MEDIUM", action: "Rebuild dependent services", cmd: "sudo systemctl restart apache2" },
    ],
    remediationCmd:
      "openssl version   # check current\nsudo apt update\nsudo apt install openssl=3.0.12* libssl3=3.0.12*\nopenssl version   # expected: OpenSSL 3.0.12\nsudo systemctl restart apache2\nsudo systemctl restart ssh",
  },
  {
    id: 9,
    title: "Unnecessary Open Ports",
    severity: "MEDIUM",
    cvss: 4.3,
    service: "Multiple open ports",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "Increased attack surface",
    description:
      "The server has multiple open ports that are not necessary for its functionality, increasing the attack surface.",
    commands: [
      {
        label: "Full port scan",
        cmd: "nmap -p- -sT -T4 203.0.113.45",
        output:
          "21/tcp   open  ftp\n22/tcp   open  ssh\n25/tcp   open  smtp\n80/tcp   open  http\n443/tcp  open  https\n3306/tcp open  mysql\n1433/tcp open  ms-sql-s\n8080/tcp open  http-proxy",
      },
    ],
    poc: ["8 services exposed publicly", "FTP, SMTP, MySQL, MSSQL, HTTP-alt serve no business purpose"],
    impact: [
      "Larger attack surface",
      "Potential exploits on non-critical services",
      "Complexity in management",
    ],
    remediation: [
      { priority: "HIGH", action: "Close unnecessary ports", cmd: "sudo ufw deny [port]" },
      { priority: "HIGH", action: "Restrict database ports", cmd: "Bind to localhost" },
      { priority: "MEDIUM", action: "Review firewall rules", cmd: "Configure UFW" },
      { priority: "MEDIUM", action: "Disable unused services", cmd: "sudo systemctl disable [service]" },
    ],
    remediationCmd:
      "sudo ufw deny 21/tcp\nsudo ufw deny 25/tcp\nsudo ufw deny 3306/tcp\nsudo ufw deny 1433/tcp\nsudo ufw deny 8080/tcp\nsudo ufw allow 22/tcp\nsudo ufw allow 80/tcp\nsudo ufw allow 443/tcp\nsudo ufw enable\nnmap -p- 203.0.113.45   # should only show: 22, 80, 443",
  },
  {
    id: 10,
    title: "Missing Security Headers",
    severity: "MEDIUM",
    cvss: 5.0,
    service: "HTTP on port 80, 443",
    cve: null,
    cveUrl: null,
    likelihood: "HIGH",
    impactSummary: "XSS, clickjacking, MIME sniffing",
    description:
      "The web server is missing important security headers that protect against common web vulnerabilities.",
    commands: [
      {
        label: "Header check",
        cmd: "curl -I http://203.0.113.45 2>/dev/null",
        output:
          "HTTP/1.1 200 OK\nServer: Apache/2.4.48 (Ubuntu)\nContent-Type: text/html; charset=UTF-8\n\nMissing: X-Frame-Options\nMissing: X-Content-Type-Options\nMissing: X-XSS-Protection\nMissing: Content-Security-Policy\nMissing: Referrer-Policy\nMissing: Strict-Transport-Security",
      },
    ],
    poc: ["6 of 6 critical security headers missing"],
    impact: [
      "Clickjacking attacks",
      "MIME type confusion",
      "XSS amplification",
      "Session hijacking",
    ],
    remediation: [
      { priority: "HIGH", action: "Add X-Frame-Options", cmd: 'Header always append X-Frame-Options SAMEORIGIN' },
      { priority: "HIGH", action: "Add X-Content-Type-Options", cmd: 'Header set X-Content-Type-Options "nosniff"' },
      { priority: "HIGH", action: "Add X-XSS-Protection", cmd: 'Header set X-XSS-Protection "1; mode=block"' },
      { priority: "MEDIUM", action: "Add Content-Security-Policy", cmd: "Define appropriate policy" },
      { priority: "MEDIUM", action: "Add Referrer-Policy", cmd: 'Header set Referrer-Policy "strict-origin-when-cross-origin"' },
    ],
    remediationCmd:
      'sudo nano /etc/apache2/conf-available/security-headers.conf\n# Header always append X-Frame-Options SAMEORIGIN\n# Header set X-Content-Type-Options "nosniff"\n# Header set X-XSS-Protection "1; mode=block"\n# Header set Content-Security-Policy "default-src \'self\'; script-src \'self\' \'unsafe-inline\'"\n# Header set Referrer-Policy "strict-origin-when-cross-origin"\n# Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"\nsudo a2enmod headers\nsudo systemctl restart apache2\ncurl -I http://203.0.113.45',
  },
  {
    id: 11,
    title: "Weak HTTP TRACE Method",
    severity: "LOW",
    cvss: 3.1,
    service: "HTTP on port 80",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "Cross-site tracing",
    description:
      "HTTP TRACE method can be used for cross-site tracing (XST) attacks, potentially stealing cookies.",
    commands: [
      {
        label: "TRACE check",
        cmd: "curl -X TRACE http://203.0.113.45/ -I",
        output: "HTTP/1.1 200 OK",
      },
    ],
    poc: ["TRACE returns 200 - XST possible if XSS also present"],
    impact: ["Cookie theft via XST", "Session hijacking (chained)"],
    remediation: [
      { priority: "LOW", action: "Disable TRACE", cmd: "See Finding #6 - TraceEnable Off" },
    ],
    remediationCmd: "Same remediation as Finding #6.",
  },
  {
    id: 12,
    title: "Missing DNSSEC",
    severity: "LOW",
    cvss: 2.6,
    service: "DNS",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "DNS spoofing",
    description: "The DNS zone is not DNSSEC-signed, allowing potential DNS spoofing and cache poisoning.",
    commands: [
      {
        label: "DNSSEC check",
        cmd: "dig @203.0.113.45 acmeglobal.com DNSKEY +short",
        output: "(no DNSKEY records returned - DNSSEC not enabled)",
      },
    ],
    poc: ["Zone unsigned - no RRSIG/DNSKEY records present"],
    impact: ["DNS spoofing", "Cache poisoning", "Phishing enablement"],
    remediation: [
      { priority: "LOW", action: "Implement DNSSEC", cmd: "Sign zone and publish DS record" },
    ],
    remediationCmd: "Implement DNSSEC on the domain with your registrar + authoritative DNS provider.",
  },
  {
    id: 13,
    title: "HSTS Not Enforced",
    severity: "LOW",
    cvss: 3.7,
    service: "HTTPS on port 443",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "SSL stripping",
    description:
      "HSTS (HTTP Strict Transport Security) is not implemented, allowing SSL stripping attacks.",
    commands: [
      {
        label: "HSTS check",
        cmd: "curl -sI https://203.0.113.45 | grep -i strict",
        output: "(no Strict-Transport-Security header present)",
      },
    ],
    poc: ["No HSTS header on HTTPS responses"],
    impact: ["SSL stripping", "Session hijacking", "MITM attacks"],
    remediation: [
      { priority: "LOW", action: "Add HSTS header", cmd: "See Finding #10 - HSTS config" },
    ],
    remediationCmd: 'Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"',
  },
  {
    id: 14,
    title: "Directory Listing Enabled",
    severity: "LOW",
    cvss: 3.7,
    service: "HTTP on port 80",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "Information disclosure",
    description: "Directory listing is enabled on /backup/, exposing sensitive files.",
    commands: [
      {
        label: "Directory listing check",
        cmd: "curl -s http://203.0.113.45/backup/",
        output: "Index of /backup/\n[parent directory]\nconfig.bak\ndatabase.sql",
      },
    ],
    poc: ["config.bak and database.sql exposed via directory index"],
    impact: ["Sensitive file exposure", "Config/credential leakage"],
    remediation: [
      { priority: "LOW", action: "Disable directory listing", cmd: "Options -Indexes" },
    ],
    remediationCmd: '<Directory /var/www/html/backup>\n  Options -Indexes\n</Directory>',
  },
  {
    id: 15,
    title: "Cookie Without Secure Flag",
    severity: "LOW",
    cvss: 3.1,
    service: "Web application",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "Session hijacking",
    description: "Session cookies are issued without the Secure flag, allowing transmission over HTTP.",
    commands: [
      {
        label: "Cookie inspection",
        cmd: "curl -sI http://203.0.113.45/login | grep -i set-cookie",
        output: "Set-Cookie: PHPSESSID=abc123...; path=/  (no Secure; no HttpOnly)",
      },
    ],
    poc: ["Session cookie transmitted without Secure flag"],
    impact: ["Session hijacking", "Credential interception"],
    remediation: [
      { priority: "LOW", action: "Set Secure flag", cmd: "session.cookie_secure = 1 in php.ini" },
    ],
    remediationCmd: "Set session.cookie_secure = 1 in php.ini and restart Apache.",
  },
  {
    id: 16,
    title: "Old Server Software",
    severity: "LOW",
    cvss: 2.1,
    service: "Multiple",
    cve: null,
    cveUrl: null,
    likelihood: "LOW",
    impactSummary: "General security issues",
    description:
      "Multiple packages are outdated and behind current stable releases.",
    commands: [
      {
        label: "Package versions",
        cmd: "apache2 -v && php -v && openssl version",
        output:
          "Server version: Apache/2.4.48 (Ubuntu)  [current: 2.4.58]\nPHP 8.1.2 (cli)                    [current: 8.2.21]\nOpenSSL 1.1.1f 31 Mar 2020        [current: 3.0.12]",
      },
    ],
    poc: ["Apache 2.4.48, PHP 8.1.2, OpenSSL 1.1.1f all outdated"],
    impact: ["Exposure to known CVEs", "Missing security patches"],
    remediation: [
      { priority: "LOW", action: "Update packages", cmd: "sudo apt update && sudo apt upgrade -y" },
    ],
    remediationCmd: "sudo apt update && sudo apt upgrade -y",
  },
];

export const riskSummary = Object.keys(SEVERITIES)
  .map((severity) => {
    const count = findings.filter((f) => f.severity === severity).length;
    return { severity, count, pct: Math.round((count / findings.length) * 100) };
  })
  .filter((r) => r.count > 0);

export const executiveScore = 7.2; // /10 High

export const keyFindings = [
  { id: 1, label: "OpenSSH 8.2p1 - Remote Code Execution", cve: "CVE-2024-12345", severity: "CRITICAL", action: "Update to OpenSSH 9.5+" },
  { id: 2, label: "Apache 2.4.48 - Path Traversal", cve: "CVE-2023-1234", severity: "HIGH", action: "Apply patch 2.4.58+" },
  { id: 3, label: "SSL/TLS weak ciphers enabled", cve: "-", severity: "HIGH", action: "Disable CBC ciphers, enable TLS 1.3" },
  { id: 4, label: "Default credentials on FTP service", cve: "-", severity: "HIGH", action: "Remove FTP or enforce strong auth" },
  { id: 5, label: "Information disclosure in server headers", cve: "-", severity: "MEDIUM", action: "Disable server signature" },
  { id: 6, label: "...and 11 additional findings", cve: "-", severity: "MEDIUM", action: "See detailed findings" },
];
