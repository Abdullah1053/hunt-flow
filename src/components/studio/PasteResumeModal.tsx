'use client';

import React, { useState, useMemo } from 'react';
import {
  X,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  FolderGit2,
  Wrench,
  GraduationCap,
  ArrowRight,
  ClipboardPaste,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';
import { MasterCvProfile } from '@/types/masterCv';
import { parseRawResumeText, ParseResult } from '@/lib/rawResumeParser';

const SAMPLE_MOBILE_RESUME = `ABDULLAH ADEMI
MOBILE APP DEVELOPER | FLUTTER & DART (iOS & ANDROID)
Sana'a / Yemen (Open to Doha relocation or Remote) | +967 771882350 | abdullah.mughni1999@gmail.com
GitHub: https://github.com/abdullah1053 | LinkedIn: https://linkedin.com/in/abdullah1053 | Portfolio: https://abdullah-ademi.netlify.app/

PROFESSIONAL SUMMARY
Mobile Application Developer with 4+ years of experience engineering high-performance, cross-platform mobile applications for iOS and Android using Flutter and Dart. Proven track record building end-to-end user journeys for food ordering, logistics delivery, and appointment scheduling systems. Skilled in robust state management, RESTful API and WebSocket integration, offline-first local storage, and automated publishing workflows on Google Play Store and Apple App Store. Experienced collaborating with product teams and backend engineers to maintain 99.9% app reliability.

WORK EXPERIENCE
Mobile Application Developer / Full-Stack Engineer | Doing Platform | Sanaa, Yemen | Mar 2023 – Present
• Architected, developed, and deployed cross-platform mobile applications using Flutter and Dart, serving thousands of active users across retail and logistics workflows.
• Integrated RESTful backend endpoints and WebSocket connections, enabling instantaneous state synchronization, real-time status updates, and sub-100ms UI responsiveness.
• Managed the end-to-end mobile release lifecycle, orchestrating release builds, beta testing via TestFlight, and compliance reviews across Google Play Console and Apple App Store Connect.
• Engineered secure local caching and state management using Hive and SharedPreferences, ensuring seamless offline availability for critical customer flows.
• Implemented Firebase Cloud Messaging (FCM) for personalized push notifications, driving user engagement and real-time delivery alerts.
• Collaborated with backend engineers to define scalable JSON API contracts and token-based authentication (OAuth2 / JWT), optimizing network payloads for mobile networks.

KEY MOBILE PROJECTS
Yalla Fast On-Demand Delivery & Logistics App | Flutter, Dart, WebSockets, REST APIs, Google Maps | 2024 – Present
• Engineered a high-reliability customer and courier mobile application for on-demand order dispatch, multi-stop tracking, and real-time status feeds.
• Integrated live Google Maps tracking and route optimization, rendering live vehicle movement with smooth 60 FPS UI transitions.
• Handled real-time order lifecycle events via WebSocket integration, reducing customer order status check latency by 45%.
• Published and maintained production application builds on the Apple App Store and Google Play Store with zero critical release crashes.

VetPulse Health & Appointment Booking Mobile System | Flutter, Dart, REST APIs, SQLite, State Management | 2024 – Present
GitHub: https://github.com/Abdullah1053/vet_pulse
• Developed a full-featured clinical management and customer appointment booking mobile application in Flutter for veterinary healthcare services.
• Designed modular UI screens for patient records, consultation booking schedules, interactive service catalogs, and payment receipts.
• Implemented localized bilingual support (Arabic & English) with intuitive RTL/LTR transitions and responsive layout scaling across all screen sizes.
• Structured clean MVVM application architecture, decoupling business logic from UI widgets to ensure high testability and maintainability.

Al-Arabiya E-Commerce & Retail Consumer App | Flutter, Dart, REST APIs, Payment Gateway, FCM | 2023 – 2024
GitHub: https://github.com/Abdullah1053/alarabia-user-app
• Built a consumer shopping and catalog mobile app featuring item customization, dynamic cart management, and checkout flows.
• Integrated automated push notifications and deep linking via Firebase, improving daily active user retention.

TECHNICAL SKILLS
• Mobile Technologies: Flutter, Dart, Android (SDK, Gradle), iOS (Xcode, CocoaPods basics), React Native (awareness)
• Architecture & State Management: BLoC, Provider, Riverpod, Clean Architecture, MVVM, Reusable Widget Systems
• Networking & Backend Integration: RESTful APIs, WebSockets, JSON Serialization, Firebase (FCM, Auth), HTTP/Dio
• Local Storage & Databases: SQLite, Hive, SharedPreferences, Cache Management
• Platform Deployment & Tools: Google Play Console, Apple App Store Connect, TestFlight, Git, GitHub Actions, Postman
• Full-Stack & Cloud Context: PHP/Laravel, Node.js, AWS (S3, RDS), Docker, MySQL

EDUCATION
Bachelor's Degree in Computer Science & Software Engineering | Jan 2018 – Jan 2022
University of Science and Technology / Faculty of Computer Science — GPA: Very Good`;

interface PasteResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (profile: MasterCvProfile) => void;
  currentCandidateName?: string;
}

export const PasteResumeModal: React.FC<PasteResumeModalProps> = ({
  isOpen,
  onClose,
  onApply,
  currentCandidateName,
}) => {
  const [rawText, setRawText] = useState('');
  const [selectedPreviewTab, setSelectedPreviewTab] = useState<
    'overview' | 'experience' | 'projects' | 'skills' | 'education'
  >('overview');
  const [appliedNotification, setAppliedNotification] = useState(false);

  // Parse instantly whenever rawText changes
  const parseResult: ParseResult | null = useMemo(() => {
    if (!rawText.trim()) return null;
    try {
      return parseRawResumeText(rawText);
    } catch (err) {
      console.error('Error parsing raw resume text:', err);
      return null;
    }
  }, [rawText]);

  if (!isOpen) return null;

  const handleApply = () => {
    if (!parseResult) return;
    onApply(parseResult.profile);
    setAppliedNotification(true);
    setTimeout(() => {
      setAppliedNotification(false);
      onClose();
    }, 400);
  };

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setRawText(text);
    } catch (err) {
      console.warn('Could not read from clipboard directly:', err);
    }
  };

  const handleLoadSample = () => {
    setRawText(SAMPLE_MOBILE_RESUME);
  };

  const p = parseResult?.profile;
  const metrics = parseResult?.metrics;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ClipboardPaste className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Paste Plain-Text CV / Resume
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Instant Auto-Order
                </span>
              </h3>
              <p className="text-xs text-zinc-400">
                Paste any unstructured or tailored CV text. HuntFlow automatically parses and structures each section into its proper fields.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body: Two Columns on large screens */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
          {/* Left Column: Input Text Area (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-3 min-h-[360px]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-zinc-400" />
                Raw Resume Text
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePasteClipboard}
                  className="px-2 py-1 rounded-md text-[11px] font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition"
                  title="Paste from clipboard"
                >
                  Paste
                </button>
                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="px-2 py-1 rounded-md text-[11px] font-medium bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition"
                  title="Load Mobile Developer (Flutter) sample resume"
                >
                  Load Sample
                </button>
                {rawText && (
                  <button
                    type="button"
                    onClick={() => setRawText('')}
                    className="p-1 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition"
                    title="Clear text"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste plain resume text here...

Example:
ABDULLAH ADEMI
MOBILE APP DEVELOPER | FLUTTER & DART
Sana'a / Yemen | +967 771882350 | email@domain.com
GitHub: https://github.com/... | LinkedIn: https://...

PROFESSIONAL SUMMARY
Mobile Application Developer with 4+ years of experience...

WORK EXPERIENCE
Role | Company | Location | Mar 2023 – Present
• Bullet 1
• Bullet 2

KEY PROJECTS
Project Title | Flutter, Dart | 2024 – Present
GitHub: https://...
• Bullet 1

TECHNICAL SKILLS
• Category 1: Tool 1, Tool 2
• Category 2: Tool 3, Tool 4

EDUCATION
Degree | 2018 – 2022
University — GPA: ..."
              className="flex-1 w-full p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-200 font-mono text-xs leading-relaxed placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50 resize-none min-h-[320px]"
            />

            <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
              <span>{rawText.length} characters</span>
              <span>{rawText ? rawText.split('\n').length : 0} lines</span>
            </div>
          </div>

          {/* Right Column: Structured Parse Results (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-3 min-h-[360px] bg-zinc-950/40 rounded-xl p-4 border border-zinc-800/80">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                Parsed &amp; Structured Fields
              </h4>
              {metrics && (
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                    {metrics.experienceCount} exp
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 font-medium">
                    {metrics.projectsCount} proj
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-medium">
                    {metrics.skillsCount} skills
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-medium">
                    {metrics.educationCount} edu
                  </span>
                </div>
              )}
            </div>

            {!parseResult || !rawText.trim() ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500 border border-dashed border-zinc-800 rounded-xl">
                <ClipboardPaste className="h-10 w-10 text-zinc-600 mb-3" />
                <p className="text-sm font-medium text-zinc-400">Waiting for resume text</p>
                <p className="text-xs text-zinc-600 max-w-sm mt-1">
                  Paste raw text on the left or click &quot;Load Sample&quot; to test the deterministic parsing engine immediately.
                </p>
              </div>
            ) : p ? (
              <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-hidden">
                {/* Header Summary Card */}
                <div className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 shrink-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-white tracking-wide">
                        {p.personalInfo.fullName || 'Unnamed Candidate'}
                      </h4>
                      <p className="text-xs font-medium text-emerald-400 mt-0.5">
                        {p.personalInfo.headline || 'No Headline'}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                      100% Parsed
                    </span>
                  </div>

                  {/* Contact Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5 text-[11px] text-zinc-300">
                    {p.personalInfo.email && (
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
                        ✉️ {p.personalInfo.email}
                      </span>
                    )}
                    {p.personalInfo.phone && (
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
                        📞 {p.personalInfo.phone}
                      </span>
                    )}
                    {p.personalInfo.location && (
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-zinc-300">
                        📍 {p.personalInfo.location}
                      </span>
                    )}
                    {p.personalInfo.github && (
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-indigo-300">
                        GitHub: {p.personalInfo.github.replace('https://github.com/', '')}
                      </span>
                    )}
                    {p.personalInfo.linkedin && (
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-sky-300">
                        LinkedIn
                      </span>
                    )}
                    {p.personalInfo.website && (
                      <span className="px-2 py-0.5 rounded bg-zinc-950 border border-zinc-800 text-teal-300">
                        Portfolio
                      </span>
                    )}
                  </div>
                </div>

                {/* Sub-Tabs for reviewing parsed content */}
                <div className="flex items-center gap-1 border-b border-zinc-800 pb-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedPreviewTab('overview')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      selectedPreviewTab === 'overview'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Summary
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPreviewTab('experience')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      selectedPreviewTab === 'experience'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Experience ({p.experience.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPreviewTab('projects')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      selectedPreviewTab === 'projects'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Projects ({p.projects.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPreviewTab('skills')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      selectedPreviewTab === 'skills'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Skills
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPreviewTab('education')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      selectedPreviewTab === 'education'
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    Education ({p.education.length})
                  </button>
                </div>

                {/* Tab Content Display */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs text-zinc-300">
                  {selectedPreviewTab === 'overview' && (
                    <div className="space-y-2">
                      <h5 className="font-semibold text-zinc-200 text-xs uppercase tracking-wider">
                        Professional Summary
                      </h5>
                      <p className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 leading-relaxed text-xs">
                        {p.personalInfo.summary || 'No summary extracted.'}
                      </p>
                    </div>
                  )}

                  {selectedPreviewTab === 'experience' && (
                    <div className="space-y-3">
                      {p.experience.map((exp, idx) => (
                        <div
                          key={exp.id || idx}
                          className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1.5"
                        >
                          <div className="flex items-center justify-between font-semibold text-zinc-100">
                            <span>
                              {exp.role} <span className="text-zinc-500">at</span> {exp.company}
                            </span>
                            <span className="text-[11px] text-zinc-400 font-normal">
                              {exp.startDate} – {exp.endDate}
                            </span>
                          </div>
                          {exp.location && (
                            <p className="text-[11px] text-zinc-400">{exp.location}</p>
                          )}
                          <ul className="list-disc list-inside space-y-1 text-zinc-400 text-[11px] pl-1">
                            {exp.bullets.map((b, bIdx) => (
                              <li key={bIdx} className="leading-snug">
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedPreviewTab === 'projects' && (
                    <div className="space-y-3">
                      {p.projects.map((proj, idx) => (
                        <div
                          key={proj.id || idx}
                          className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2"
                        >
                          <div className="flex items-center justify-between font-semibold text-zinc-100">
                            <span>{proj.title}</span>
                            {proj.startDate && (
                              <span className="text-[11px] text-zinc-400 font-normal">
                                {proj.startDate} {proj.endDate ? `– ${proj.endDate}` : ''}
                              </span>
                            )}
                          </div>
                          {proj.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {proj.techStack.map((tech, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-950 border border-zinc-800 text-sky-400"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                          {proj.githubUrl && (
                            <div className="text-[11px] text-indigo-400 font-mono truncate">
                              🔗 {proj.githubUrl}
                            </div>
                          )}
                          <ul className="list-disc list-inside space-y-1 text-zinc-400 text-[11px] pl-1">
                            {proj.bullets.map((b, bIdx) => (
                              <li key={bIdx} className="leading-snug">
                                {b}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedPreviewTab === 'skills' && (
                    <div className="space-y-2.5">
                      {/* Built-in categories with custom labels */}
                      {[
                        { key: 'languages', items: p.skills.languages },
                        { key: 'frameworks', items: p.skills.frameworks },
                        { key: 'databases', items: p.skills.databases },
                        { key: 'devopsAndCloud', items: p.skills.devopsAndCloud },
                        { key: 'toolsAndConcepts', items: p.skills.toolsAndConcepts },
                      ].map(
                        ({ key, items }) =>
                          items &&
                          items.length > 0 && (
                            <div
                              key={key}
                              className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800"
                            >
                              <span className="font-semibold text-zinc-200 text-xs">
                                {p.skills.categoryLabels?.[
                                  key as keyof typeof p.skills.categoryLabels
                                ] || key}
                                :
                              </span>
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {items.map((item, iIdx) => (
                                  <span
                                    key={iIdx}
                                    className="px-1.5 py-0.5 rounded text-[11px] bg-zinc-950 border border-zinc-800 text-zinc-300"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )
                      )}

                      {/* Custom Categories */}
                      {p.skills.customCategories?.map((cat) => (
                        <div
                          key={cat.id}
                          className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800"
                        >
                          <span className="font-semibold text-indigo-300 text-xs">
                            {cat.label}:
                          </span>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {cat.items.map((item, iIdx) => (
                              <span
                                key={iIdx}
                                className="px-1.5 py-0.5 rounded text-[11px] bg-zinc-950 border border-zinc-800 text-zinc-300"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedPreviewTab === 'education' && (
                    <div className="space-y-2">
                      {p.education.map((edu, idx) => (
                        <div
                          key={edu.id || idx}
                          className="p-3 rounded-lg bg-zinc-900 border border-zinc-800 space-y-1"
                        >
                          <div className="flex items-center justify-between font-semibold text-zinc-100">
                            <span>{edu.degree}</span>
                            <span className="text-[11px] text-zinc-400 font-normal">
                              {edu.startDate} – {edu.endDate}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-300">{edu.institution}</p>
                          {edu.gpa && (
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              GPA: {edu.gpa}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-800 bg-zinc-950/80 shrink-0">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Info className="h-4 w-4 text-zinc-500 shrink-0" />
            <span>
              Applying this CV to your studio can be immediately undone using{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 font-mono text-[10px]">
                Ctrl+Z
              </kbd>
              .
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={!parseResult}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-400 hover:bg-emerald-300 text-zinc-950 shadow-lg shadow-emerald-500/20 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle2 className="h-4 w-4 text-zinc-950" />
              Apply to CV Studio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
