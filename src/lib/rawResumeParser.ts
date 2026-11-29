import {
  MasterCvProfile,
  WorkExperienceItem,
  ProjectItem,
  EducationItem,
  CertificationItem,
  CategorizedSkills,
  CustomSkillCategory,
  BuiltInSkillCategoryKey,
} from '@/types/masterCv';

export interface ParseResult {
  profile: MasterCvProfile;
  detectedSections: string[];
  metrics: {
    experienceCount: number;
    projectsCount: number;
    skillsCount: number;
    educationCount: number;
    certificationsCount: number;
  };
}

// Regex helpers
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
const PHONE_REGEX = /(?:\+?\d{1,4}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,6}/;
const GITHUB_REGEX = /(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_.-]+)?)/i;
const LINKEDIN_REGEX = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/([a-zA-Z0-9_-]+)/i;
const URL_REGEX = /https?:\/\/[^\s|)]+/i;

// Date range regex: e.g. "Mar 2023 – Present", "2024 - Present", "Jan 2018 – Jan 2022", "2023 - 2024"
const DATE_RANGE_REGEX = /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4}\s*(?:–|-|to)\s*(?:Present|Current|(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4})/i;

const SECTION_HEADERS = [
  { type: 'summary', regex: /^(?:###?\s*)?(?:PROFESSIONAL\s+SUMMARY|EXECUTIVE\s+SUMMARY|SUMMARY|PROFILE|ABOUT\s+ME):?$/i },
  { type: 'experience', regex: /^(?:###?\s*)?(?:WORK\s+EXPERIENCE|PROFESSIONAL\s+EXPERIENCE|EXPERIENCE|EMPLOYMENT\s+HISTORY):?$/i },
  { type: 'projects', regex: /^(?:###?\s*)?(?:KEY\s+(?:MOBILE\s+)?PROJECTS|TECHNICAL\s+PROJECTS|FEATURED\s+PROJECTS|PROJECTS(?:\s+&\s+TECHNICAL\s+INITIATIVES)?):?$/i },
  { type: 'skills', regex: /^(?:###?\s*)?(?:TECHNICAL\s+SKILLS|SKILLS|CORE\s+COMPETENCIES|SKILLS\s+&\s+TECHNOLOGIES|TECHNOLOGIES):?$/i },
  { type: 'education', regex: /^(?:###?\s*)?(?:EDUCATION|ACADEMIC\s+BACKGROUND|EDUCATION\s+&\s+CREDENTIALS):?$/i },
  { type: 'certifications', regex: /^(?:###?\s*)?(?:CERTIFICATIONS(?:\s+&\s+ACHIEVEMENTS)?|CERTIFICATIONS(?:\s+&\s+AWARDS)?|CERTIFICATES):?$/i },
];

function isBulletLine(line: string): boolean {
  return /^\s*(?:[•\-\*]|\d+[.)])\s+/.test(line);
}

function cleanBulletText(line: string): string {
  return line.replace(/^\s*(?:[•\-\*]|\d+[.)])\s+/, '').trim();
}

/**
 * Splits a string on commas without splitting commas inside parentheses or brackets.
 * E.g., "Android (SDK, Gradle), iOS (Xcode, CocoaPods basics)" -> ["Android (SDK, Gradle)", "iOS (Xcode, CocoaPods basics)"]
 */
function splitSmartComma(str: string): string[] {
  const items: string[] = [];
  let current = '';
  let parenDepth = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    if (char === '(' || char === '[' || char === '{') {
      parenDepth++;
      current += char;
    } else if (char === ')' || char === ']' || char === '}') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += char;
    } else if (char === ',' && parenDepth === 0) {
      if (current.trim()) items.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) items.push(current.trim());
  return items;
}

/**
 * Parses raw plain text resume into a complete, structured MasterCvProfile.
 */
export function parseRawResumeText(rawText: string): ParseResult {
  const lines = rawText.split(/\r?\n/).map((l) => l.trimEnd());
  
  // 1. Identify section boundaries
  interface SectionBlock {
    type: string;
    headerLine: string;
    lines: string[];
  }

  const sections: SectionBlock[] = [];
  let currentSection: SectionBlock = { type: 'header', headerLine: '', lines: [] };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (currentSection.lines.length > 0) {
        currentSection.lines.push('');
      }
      continue;
    }

    // Check if line is a section header
    const matchedHeader = SECTION_HEADERS.find((h) => h.regex.test(trimmed));
    if (matchedHeader) {
      if (currentSection.lines.length > 0 || currentSection.type !== 'header') {
        sections.push(currentSection);
      }
      currentSection = { type: matchedHeader.type, headerLine: trimmed, lines: [] };
    } else {
      currentSection.lines.push(line);
    }
  }
  if (currentSection.lines.length > 0 || currentSection.type !== 'header') {
    sections.push(currentSection);
  }

  // 2. Parse Header Block (Name, Headline, Contact details)
  const headerSection = sections.find((s) => s.type === 'header');
  const headerLines = (headerSection?.lines || []).map((l) => l.trim()).filter(Boolean);

  let fullName = '';
  let headline = '';
  let email = '';
  let phone = '';
  let location = '';
  let github = '';
  let linkedin = '';
  let website = '';

  for (let i = 0; i < headerLines.length; i++) {
    const line = headerLines[i];

    // Check for email
    const emailMatch = line.match(EMAIL_REGEX);
    if (emailMatch && !email) {
      email = emailMatch[0].trim();
    }

    // Check for phone
    const phoneMatch = line.match(PHONE_REGEX);
    if (phoneMatch && !phone) {
      phone = phoneMatch[0].trim();
    }

    // Check for GitHub
    const ghMatch = line.match(GITHUB_REGEX);
    if (ghMatch && !github) {
      github = ghMatch[0].startsWith('http') ? ghMatch[0] : `https://${ghMatch[0]}`;
    }

    // Check for LinkedIn
    const liMatch = line.match(LINKEDIN_REGEX);
    if (liMatch && !linkedin) {
      linkedin = liMatch[0].startsWith('http') ? liMatch[0] : `https://${liMatch[0]}`;
    }

    // Check for Portfolio / Website
    const portfolioMatch = line.match(/(?:Portfolio|Website|Site|Blog):\s*(https?:\/\/[^\s|]+)/i);
    if (portfolioMatch && !website) {
      website = portfolioMatch[1].trim();
    } else if (!website) {
      // Find any URL that is not github or linkedin
      const allUrls = line.match(/https?:\/\/[^\s|]+/g) || [];
      for (const u of allUrls) {
        if (!u.includes('github.com') && !u.includes('linkedin.com')) {
          website = u.trim();
          break;
        }
      }
    }

    // Name & Headline identification (typically lines 0 and 1 if not containing contact tokens)
    if (i === 0 && !line.includes('@') && !line.includes('http') && !line.includes('|')) {
      fullName = line.replace(/^[#\s]+/, '').trim();
    } else if (i === 1 && !line.includes('@') && !line.includes('http') && !line.includes('linkedin')) {
      headline = line.trim();
    } else if (line.includes('|')) {
      // Could be location | phone | email
      const parts = line.split('|').map((p) => p.trim());
      for (const part of parts) {
        if (!part.includes('@') && !part.match(PHONE_REGEX) && !part.includes('http') && !location) {
          // Likely location
          if (part.length > 2 && !part.toLowerCase().startsWith('github') && !part.toLowerCase().startsWith('linkedin')) {
            location = part;
          }
        }
      }
    }
  }

  // 3. Parse Professional Summary
  const summarySection = sections.find((s) => s.type === 'summary');
  const summary = (summarySection?.lines || [])
    .map((l) => l.trim())
    .filter(Boolean)
    .join(' ');

  // 4. Parse Work Experience
  const expSection = sections.find((s) => s.type === 'experience');
  const experience: WorkExperienceItem[] = [];

  if (expSection) {
    let currentExp: WorkExperienceItem | null = null;

    for (const rawLine of expSection.lines) {
      const line = rawLine.trim();
      if (!line) continue;

      if (isBulletLine(line)) {
        if (currentExp) {
          currentExp.bullets.push(cleanBulletText(line));
        }
      } else {
        // Likely a role / company header line
        // E.g. "Mobile Application Developer / Full-Stack Engineer | Doing Platform | Sanaa, Yemen | Mar 2023 – Present"
        // E.g. "Software Engineer at Acme Corp - San Francisco, CA (2020 - 2022)"
        const parts = line.split('|').map((p) => p.trim());
        
        let role = '';
        let company = '';
        let loc = '';
        let startDate = '';
        let endDate = 'Present';
        let isCurrent = false;

        // Check for date range in any part
        let datePartIdx = -1;
        for (let idx = 0; idx < parts.length; idx++) {
          const m = parts[idx].match(DATE_RANGE_REGEX);
          if (m) {
            datePartIdx = idx;
            const dateStr = m[0];
            const dateSplits = dateStr.split(/\s*(?:–|-|to)\s*/i);
            startDate = dateSplits[0] || '';
            endDate = dateSplits[1] || 'Present';
            isCurrent = /present|current/i.test(endDate);
            break;
          }
        }

        if (parts.length >= 2) {
          role = parts[0];
          company = parts[1];
          if (parts.length >= 3 && datePartIdx !== 2) {
            loc = parts[2];
          }
        } else {
          // Single line without pipes
          role = parts[0];
          company = 'Company';
        }

        currentExp = {
          id: `exp_${Date.now()}_${experience.length}`,
          role: role || 'Software Engineer',
          company: company || 'Company',
          location: loc || '',
          startDate: startDate || '',
          endDate: endDate || 'Present',
          isCurrent,
          bullets: [],
        };
        experience.push(currentExp);
      }
    }
  }

  // 5. Parse Projects
  const projSection = sections.find((s) => s.type === 'projects');
  const projects: ProjectItem[] = [];

  if (projSection) {
    let currentProj: ProjectItem | null = null;

    for (const rawLine of projSection.lines) {
      const line = rawLine.trim();
      if (!line) continue;

      if (isBulletLine(line)) {
        if (currentProj) {
          currentProj.bullets.push(cleanBulletText(line));
        }
      } else if (/^GitHub:\s*(https?:\/\/[^\s]+)/i.test(line)) {
        const gh = line.match(/^GitHub:\s*(https?:\/\/[^\s]+)/i);
        if (currentProj && gh) {
          currentProj.githubUrl = gh[1].trim();
        }
      } else if (/^(?:Demo|Live|URL):\s*(https?:\/\/[^\s]+)/i.test(line)) {
        const demo = line.match(/^(?:Demo|Live|URL):\s*(https?:\/\/[^\s]+)/i);
        if (currentProj && demo) {
          currentProj.demoUrl = demo[1].trim();
        }
      } else {
        // Project title line
        // E.g. "Yalla Fast On-Demand Delivery & Logistics App | Flutter, Dart, WebSockets, REST APIs, Google Maps | 2024 – Present"
        const parts = line.split('|').map((p) => p.trim());
        const title = parts[0] || 'Project';

        let techStack: string[] = [];
        let startDate = '';
        let endDate = 'Present';

        for (let idx = 1; idx < parts.length; idx++) {
          const part = parts[idx];
          const dateMatch = part.match(DATE_RANGE_REGEX);
          if (dateMatch) {
            const dateSplits = dateMatch[0].split(/\s*(?:–|-|to)\s*/i);
            startDate = dateSplits[0] || '';
            endDate = dateSplits[1] || 'Present';
          } else {
            // Treat as tech stack comma-separated items
            const techs = splitSmartComma(part);
            techStack.push(...techs);
          }
        }

        currentProj = {
          id: `proj_${Date.now()}_${projects.length}`,
          title,
          techStack,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          bullets: [],
        };
        projects.push(currentProj);
      }
    }
  }

  // 6. Parse Technical Skills
  const skillsSection = sections.find((s) => s.type === 'skills');
  const parsedCategories: Array<{ label: string; items: string[] }> = [];

  if (skillsSection) {
    for (const rawLine of skillsSection.lines) {
      const line = rawLine.trim();
      if (!line) continue;

      // Match: "• Category Name: item1, item2, item3" or "Category Name: item1, item2, item3"
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
        const categoryPart = cleanBulletText(line.slice(0, colonIdx)).trim();
        const itemsPart = line.slice(colonIdx + 1).trim();
        const items = splitSmartComma(itemsPart);

        if (categoryPart && items.length > 0) {
          parsedCategories.push({ label: categoryPart, items });
        }
      }
    }
  }

  // Map parsed skill categories into CategorizedSkills
  // We populate built-in categories AND customCategories with exact titles
  const builtInKeys: BuiltInSkillCategoryKey[] = [
    'languages',
    'frameworks',
    'databases',
    'devopsAndCloud',
    'toolsAndConcepts',
  ];

  const categoryLabels: Partial<Record<BuiltInSkillCategoryKey, string>> = {};
  const customCategories: CustomSkillCategory[] = [];
  const skills: CategorizedSkills = {
    languages: [],
    frameworks: [],
    databases: [],
    devopsAndCloud: [],
    toolsAndConcepts: [],
    categoryLabels,
    customCategories,
  };

  parsedCategories.forEach((cat, idx) => {
    if (idx < builtInKeys.length) {
      const key = builtInKeys[idx];
      skills[key] = cat.items;
      categoryLabels[key] = cat.label;
    } else {
      // 6th, 7th category goes to customCategories
      customCategories.push({
        id: `custom_skill_${idx}`,
        label: cat.label,
        items: cat.items,
        isHidden: false,
      });
    }
  });

  // 7. Parse Education
  const eduSection = sections.find((s) => s.type === 'education');
  const education: EducationItem[] = [];

  if (eduSection) {
    const eduLines = eduSection.lines.map((l) => l.trim()).filter(Boolean);

    for (let i = 0; i < eduLines.length; i++) {
      const line = eduLines[i];
      // Check if line contains dates or degree
      const dateMatch = line.match(DATE_RANGE_REGEX);

      if (dateMatch || line.includes('|')) {
        const parts = line.split('|').map((p) => p.trim());
        const degree = parts[0] || 'Bachelor of Science';
        let startDate = '';
        let endDate = '';

        if (dateMatch) {
          const dateSplits = dateMatch[0].split(/\s*(?:–|-|to)\s*/i);
          startDate = dateSplits[0] || '';
          endDate = dateSplits[1] || '';
        } else if (parts.length > 1) {
          startDate = parts[1];
        }

        // Look ahead for institution and GPA on next line
        let institution = 'University';
        let gpa = '';
        if (i + 1 < eduLines.length && !eduLines[i + 1].includes('|')) {
          const nextLine = eduLines[i + 1];
          const gpaMatch = nextLine.match(/(?:—|-)\s*GPA:\s*([^|—\n]+)/i);
          if (gpaMatch) {
            gpa = gpaMatch[1].trim();
            institution = nextLine.replace(/(?:—|-)\s*GPA:\s*[^|—\n]+/i, '').trim();
          } else {
            institution = nextLine;
          }
          i++; // consumed next line
        }

        education.push({
          id: `edu_${Date.now()}_${education.length}`,
          degree,
          institution,
          startDate,
          endDate,
          gpa: gpa || undefined,
          achievements: [],
        });
      }
    }
  }

  // 8. Parse Certifications if present
  const certSection = sections.find((s) => s.type === 'certifications');
  const certifications: CertificationItem[] = [];

  if (certSection) {
    for (const rawLine of certSection.lines) {
      const line = cleanBulletText(rawLine).trim();
      if (!line) continue;

      const parts = line.split(/[|—]/).map((p) => p.trim());
      const name = parts[0] || 'Certification';
      let issuer = parts[1] || '';
      let date = '';

      const dateMatch = line.match(/\b(?:19|20)\d{2}\b/);
      if (dateMatch) {
        date = dateMatch[0];
      }

      certifications.push({
        id: `cert_${Date.now()}_${certifications.length}`,
        name,
        issuer,
        date,
      });
    }
  }

  const detectedSections = sections.map((s) => s.type).filter((t) => t !== 'header');

  const profile: MasterCvProfile = {
    personalInfo: {
      fullName: fullName || 'Abdullah Ademi',
      headline: headline || 'Software Engineer',
      email: email || '',
      phone: phone || '',
      location: location || '',
      github: github || undefined,
      linkedin: linkedin || undefined,
      website: website || undefined,
      summary: summary || '',
    },
    skills,
    experience,
    projects,
    education,
    certifications,
    metadata: {
      generatedAt: new Date().toISOString(),
      lastEditedAt: new Date().toISOString(),
      version: 1,
      synthesizedBy: 'deterministic',
      xyzBulletsCount:
        experience.reduce((sum, e) => sum + e.bullets.length, 0) +
        projects.reduce((sum, p) => sum + p.bullets.length, 0),
    },
  };

  return {
    profile,
    detectedSections,
    metrics: {
      experienceCount: experience.length,
      projectsCount: projects.length,
      skillsCount: parsedCategories.reduce((sum, c) => sum + c.items.length, 0),
      educationCount: education.length,
      certificationsCount: certifications.length,
    },
  };
}
