import type { SecurityTip } from '../types/security';

export const SECURITY_TIPS: readonly SecurityTip[] = [
  {
    id: 'length-over-complexity',
    title: 'Prioritize length before clever substitutions',
    category: 'Creation',
    priority: 'Essential',
    summary:
      'Adding extra characters multiplies guessing combinations far faster than swapping "a" for "@" or "o" for "0". Automated cracking tools apply standard leetspeak rules instantaneously.',
    actionSteps: [
      'Aim for at least 16 characters for email, banking, and cloud accounts.',
      'Use 12 characters only as an absolute floor on low-risk sites.',
      'Prefer 4 to 6 unrelated random words when you need to memorize a login.',
    ],
    exampleGood: 'Harbor-Copper-Quartz-Lantern-48',
    exampleBad: 'P@ssw0rd2026!',
  },
  {
    id: 'unique-per-account',
    title: 'Never reuse a password across different services',
    category: 'Hygiene',
    priority: 'Essential',
    summary:
      'When a minor site suffers a breach, attackers automatically replay those leaked email-and-password pairs against banking, email, and shopping sites (credential stuffing).',
    actionSteps: [
      'Assign a completely unique generated password to every login.',
      'Treat your primary email account as the master key — it deserves the strongest password.',
      'If a site limits characters or length, never weaken your other accounts to match it.',
    ],
  },
  {
    id: 'use-password-manager',
    title: 'Let a dedicated password manager remember the hard strings',
    category: 'Hygiene',
    priority: 'Essential',
    summary:
      'Humans are predictable when inventing passwords from memory. Storing unique 20+ character generated passwords inside a reputable encrypted vault removes memory burden.',
    actionSteps: [
      'Memorize only one long, random master passphrase for your vault.',
      'Enable automatic generation whenever creating or updating an account.',
      'Keep an offline recovery sheet or backup code stored in a locked physical location.',
    ],
  },
  {
    id: 'enable-mfa-passkeys',
    title: 'Pair strong passwords with Passkeys or hardware/app MFA',
    category: 'Authentication',
    priority: 'Essential',
    summary:
      'Even a strong password can be captured by a phishing site. Multi-factor authentication blocks unauthorized sign-ins unless the attacker also holds your second factor.',
    actionSteps: [
      'Use Passkeys (FIDO2) or a physical security key where supported.',
      'Choose an authenticator app over SMS text codes whenever possible.',
      'Store single-use backup recovery codes offline in case you lose your phone.',
    ],
  },
  {
    id: 'windows-hello-bitlocker',
    title: 'Harden Windows 10 and 11 sign-in with Windows Hello & BitLocker',
    category: 'Windows Security',
    priority: 'Recommended',
    summary:
      'On desktop PCs, a device-bound Windows Hello PIN or biometric sign-in resists network phishing, while BitLocker protects local files if a laptop is lost or stolen.',
    actionSteps: [
      'Use Windows Hello PIN/biometrics backed by TPM rather than typing your Microsoft password in public.',
      'Verify BitLocker Device Encryption is enabled under Privacy & security settings.',
      'Lock your workstation quickly with Win + L whenever stepping away from your desk.',
    ],
  },
  {
    id: 'avoid-clipboard-exposure',
    title: 'Manage Windows clipboard history carefully',
    category: 'Windows Security',
    priority: 'Recommended',
    summary:
      'Windows Clipboard History (Win + V) and cloud clipboard sync can retain copied passwords longer than intended if left enabled.',
    actionSteps: [
      'Turn off clipboard sync across devices when working with sensitive credentials.',
      'Clear clipboard history after pasting temporary secrets or recovery keys.',
      'Use auto-fill from a password manager instead of plain copy-paste whenever supported.',
    ],
  },
  {
    id: 'avoid-personal-patterns',
    title: 'Exclude personal details, keyboard walks, and years',
    category: 'Creation',
    priority: 'Essential',
    summary:
      'Names, birthdays, pet names, sports teams, and calendar years are prioritized in targeted wordlists generated from public profiles and prior leaks.',
    actionSteps: [
      'Never build passwords around your name, street, phone number, or birth year.',
      'Avoid keyboard trails like "qwerty", "asdf", or "1q2w3e4r".',
      'Skip predictable templates like CapitalizedWord + 2 digits + exclamation mark.',
    ],
    exampleGood: 'v9#kL!2pR$8xM&4z',
    exampleBad: 'Michael1994!',
  },
  {
    id: 'phishing-domain-check',
    title: 'Inspect domains before entering credentials',
    category: 'Authentication',
    priority: 'Recommended',
    summary:
      'Look-alike domains mimic legitimate login pages closely. Password managers and Passkeys refuse to autofill on mismatched domains, acting as an extra safety check.',
    actionSteps: [
      'Read the main domain name right before the first slash, ignoring deceptive subdomains.',
      'Navigate via bookmarks instead of clicking urgent links in emails or messages.',
      'If autofill does not trigger on a familiar site, pause and inspect the URL carefully.',
    ],
  },
  {
    id: 'breach-response-plan',
    title: 'Respond systematically after a suspected breach',
    category: 'Breach Response',
    priority: 'Essential',
    summary:
      'Rapid rotation and session revocation limit damage immediately if a credential leaks or you accidentally enter a password on an untrusted page.',
    actionSteps: [
      'Change the affected password first — and any other account that shared it.',
      'Use "Sign out of all devices/sessions" to invalidate stolen cookies or tokens.',
      'Audit connected OAuth apps, forwarding rules, and recovery phone numbers.',
    ],
  },
  {
    id: 'entropy-vs-rotation',
    title: 'Replace weak passwords now; skip arbitrary forced resets',
    category: 'Hygiene',
    priority: 'Advanced',
    summary:
      'Modern NIST guidance discourages forcing arbitrary 90-day resets on already strong unique passwords, because frequent resets drive users toward weak incremental patterns.',
    actionSteps: [
      'Use a long, unique password from the start and leave it active unless exposed.',
      'Rotate immediately whenever a breach, malware alert, or unauthorized login occurs.',
      'Avoid incrementing trailing numbers like Spring1 → Spring2 → Spring3.',
    ],
  },
  {
    id: 'windows-local-account-defense',
    title: 'Run daily desktop tasks on a standard Windows account',
    category: 'Windows Security',
    priority: 'Advanced',
    summary:
      'Separating everyday browsing from Administrator privileges limits what accidental downloads or malicious scripts can alter silently on your machine.',
    actionSteps: [
      'Keep User Account Control (UAC) enabled at the default or higher prompt level.',
      'Install security updates promptly for Windows, browsers, and PDF readers.',
      'Enable Windows Defender SmartScreen to flag suspicious executables before launch.',
    ],
  },
  {
    id: 'recovery-email-hardening',
    title: 'Protect recovery questions with random answers',
    category: 'Breach Response',
    priority: 'Recommended',
    summary:
      'Security questions like "first school" or "mother’s maiden name" are easy to discover online and often bypass your main password entirely.',
    actionSteps: [
      'Treat security question answers like secondary passwords — store generated answers in your vault.',
      'Remove outdated phone numbers or secondary email addresses you no longer control.',
      'Enable login notifications on your primary email and financial accounts.',
    ],
  },
] as const;
