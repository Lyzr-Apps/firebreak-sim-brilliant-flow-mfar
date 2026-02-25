'use client'

import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react'
import { callAIAgent, type AIAgentResponse } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { FiRadio, FiUsers, FiTrendingUp, FiBarChart2, FiAlertTriangle, FiChevronRight, FiCheck, FiLoader, FiShield, FiActivity, FiSend, FiClock, FiArrowUp, FiArrowDown, FiMinus, FiHash, FiMessageCircle, FiThumbsUp, FiShare2, FiAlertCircle, FiTarget, FiAward, FiZap, FiRefreshCw, FiChevronDown, FiChevronUp, FiFileText, FiStar, FiInfo, FiPlay, FiSettings, FiGlobe, FiX } from 'react-icons/fi'
import { HiOutlineBuildingOffice2, HiOutlineNewspaper, HiOutlineExclamationTriangle } from 'react-icons/hi2'
import { RiRobot2Line } from 'react-icons/ri'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const CRISIS_MANAGER_ID = '699f1463d2bd3731db26bd43'
const REPORT_AGENT_ID = '699f1463d5b1b4a24102590f'

const INDUSTRIES = ['Technology', 'Healthcare', 'Financial Services', 'Energy', 'Retail', 'Manufacturing', 'Aviation', 'Pharmaceutical']
const CRISIS_TYPES = ['Data Breach', 'Product Recall', 'Executive Misconduct', 'Environmental Disaster', 'Workplace Safety Incident', 'Financial Fraud', 'Cybersecurity Attack', 'Supply Chain Failure']
const TEAM_ROLES = ['CEO', 'CCO/Communications Director', 'Legal Counsel', 'CISO/CTO', 'HR Director', 'Operations Lead']
const DIFFICULTY_LABELS: Record<number, string> = { 1: 'Introductory', 2: 'Moderate', 3: 'Challenging', 4: 'Severe', 5: 'Catastrophic' }

const AGENTS = [
  { id: CRISIS_MANAGER_ID, name: 'Crisis Simulation Manager', purpose: 'Orchestrates multi-phase crisis injects and evaluations' },
  { id: REPORT_AGENT_ID, name: 'After-Action Report Agent', purpose: 'Generates comprehensive post-simulation analysis' },
]

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────
const SAMPLE_PHASE: PhaseData = {
  phase_number: 1,
  phase_title: 'Initial Breach Discovery',
  severity_level: 'high',
  media_pressure: {
    journalist_inquiries: [
      { journalist_name: 'Sarah Chen', outlet: 'The Wall Street Journal', question: 'Can you confirm reports that customer data including financial records has been accessed by unauthorized parties?', deadline: '2 hours' },
      { journalist_name: 'Marcus Thompson', outlet: 'TechCrunch', question: 'Sources say your security team knew about the vulnerability for 3 months. What is your response?', deadline: '4 hours' },
    ],
    breaking_news: [
      { outlet: 'Reuters', headline: 'BREAKING: Major Data Breach at Apex Technologies Exposes 12M Customer Records', timestamp: '14:32 UTC', summary: 'A massive data breach at Apex Technologies has reportedly exposed personal and financial data of approximately 12 million customers. The breach, believed to have occurred over several weeks, was discovered when customer data appeared on dark web forums.' },
      { outlet: 'Bloomberg', headline: 'Apex Technologies Stock Plunges 8% on Data Breach Reports', timestamp: '14:45 UTC', summary: 'Shares of Apex Technologies fell sharply in afternoon trading as news of a significant data breach spread across financial markets.' },
    ],
    press_conference_questions: [
      { journalist_name: 'Elena Rodriguez', question: 'When exactly did your team first become aware of unauthorized access, and why wasn\'t the public notified sooner?' },
      { journalist_name: 'David Park', question: 'What specific encryption standards were in place to protect customer financial data?' },
    ],
    media_narrative: 'Media coverage is intensifying rapidly. The dominant narrative focuses on potential negligence and delayed disclosure. Multiple outlets are drawing comparisons to previous major breaches in the industry.',
    severity_level: 'high',
  },
  stakeholder_pressure: {
    board_communications: [
      { sender_name: 'Richard Harmon', sender_title: 'Board Chairman', message: 'I need a full briefing within the hour. The board is convening an emergency session. We need to understand the full scope and our legal exposure.', urgency: 'critical' },
    ],
    partner_concerns: [
      { organization: 'Global Payments Corp', contact_name: 'Jennifer Walsh', message: 'We are reviewing our data sharing agreement effective immediately. Please provide a detailed timeline of the breach and confirm whether any of our shared customer data was compromised.', business_impact: 'Potential suspension of payment processing partnership worth $45M annually' },
    ],
    employee_communications: [
      { source: 'Engineering Team (Anonymous)', message: 'Several team members are concerned that security warnings raised in Q2 were deprioritized. Morale is dropping and some are updating their resumes.', sentiment: 'negative' },
      { source: 'Customer Support Lead', message: 'Call volume has tripled in the last hour. Our team needs talking points and authorization to offer credit monitoring services.', sentiment: 'urgent' },
    ],
    regulatory_notices: [
      { agency: 'Federal Trade Commission', subject: 'Preliminary Investigation Notice', message: 'The FTC is initiating a preliminary review of the reported data breach at Apex Technologies pursuant to Section 5 of the FTC Act.', deadline: '14 business days', compliance_required: 'Full incident report, affected user count, remediation timeline' },
    ],
    stakeholder_summary: 'Stakeholder pressure is mounting from all directions. The board demands answers, key partners are threatening to suspend relationships, employees are demoralized, and regulators have initiated proceedings.',
    pressure_level: 'high',
  },
  social_media: {
    viral_posts: [
      { platform: 'Twitter/X', username: '@CyberWatchdog', content: 'THREAD: I\'ve confirmed the Apex Technologies breach. The data dump on the dark web includes full names, SSNs, and credit card numbers for millions. This is one of the worst I\'ve seen. #ApexBreach', likes: 24500, shares: 18200, comments: 3400, persona_type: 'Security Researcher' },
      { platform: 'Reddit', username: 'u/DataPrivacyMatters', content: 'Apex Technologies customer here. Just checked and my data is on the leaked list. This company had one job - protect our data. Filed a complaint with the FTC. Who else is joining the class action?', likes: 15800, shares: 4200, comments: 2100, persona_type: 'Affected Customer' },
    ],
    hashtag_campaigns: [
      { hashtag: '#ApexBreach', status: 'trending', trajectory: 'rapidly growing', example_usage: 'I trusted Apex Technologies with my data and they failed us all. #ApexBreach #DataBreach' },
      { hashtag: '#DeleteApex', status: 'emerging', trajectory: 'gaining momentum', example_usage: 'Time to move to a competitor that actually cares about security. #DeleteApex' },
    ],
    influencer_reactions: [
      { name: 'TechReview Pro', platform: 'YouTube', followers: '4.2M', post_content: 'Making an emergency video about the Apex breach. This is exactly what I warned about in my cybersecurity series. Companies cutting corners on security will always pay the price.', stance: 'critical' },
    ],
    sentiment_analysis: { positive_pct: 5, neutral_pct: 15, negative_pct: 55, hostile_pct: 25, narrative: 'Overwhelming negative sentiment dominated by anger over perceived negligence and fear over personal data exposure.' },
    trending_context: ['#DataBreach trending globally', 'Apex Technologies stock mentioned 50K+ times', 'Class action discussions dominating legal forums'],
    virality_level: 'high',
  },
  evaluation: null,
  phase_narrative: 'The crisis has erupted with devastating speed. A major data breach at Apex Technologies has exposed approximately 12 million customer records, including sensitive financial data. The breach was discovered when security researchers identified customer data appearing on dark web forums. Media coverage is intensifying, with major outlets running breaking news coverage. Stock prices have plummeted, regulators have initiated investigations, and social media outrage is reaching fever pitch. Your crisis team must respond immediately to contain the damage and begin the recovery process.',
  escalation_status: 'escalating',
  is_final_phase: false,
  next_phase_preview: 'Phase 2 will introduce regulatory escalation, potential lawsuits, and internal whistleblower developments based on your response quality.',
}

const SAMPLE_REPORT: ReportData = {
  executive_summary: 'The Apex Technologies crisis simulation revealed a team with strong foundational communication skills but significant gaps in regulatory response timeliness and stakeholder prioritization. The team demonstrated empathetic messaging but struggled to maintain consistent narratives across channels as the crisis escalated through 3 phases.',
  performance_scores: {
    timeliness: { score: 62, grade: 'C' },
    transparency: { score: 78, grade: 'B' },
    stakeholder_prioritization: { score: 55, grade: 'D' },
    messaging_consistency: { score: 71, grade: 'B-' },
    action_decisiveness: { score: 68, grade: 'C+' },
    empathy_tone: { score: 85, grade: 'A-' },
  },
  radar_chart_data: [
    { dimension: 'Timeliness', score: 62, max: 100 },
    { dimension: 'Transparency', score: 78, max: 100 },
    { dimension: 'Stakeholder Priority', score: 55, max: 100 },
    { dimension: 'Messaging', score: 71, max: 100 },
    { dimension: 'Decisiveness', score: 68, max: 100 },
    { dimension: 'Empathy', score: 85, max: 100 },
  ],
  timeline_analysis: [
    { phase_number: 1, phase_title: 'Initial Breach Discovery', overall_score: 65, key_decisions: ['Issued holding statement within 1 hour', 'Engaged external forensics team'], consequences: ['Delayed regulatory notification drew criticism', 'Market confidence further eroded'], turning_points: ['Decision to withhold full scope initially backfired when leaked'] },
    { phase_number: 2, phase_title: 'Regulatory Escalation', overall_score: 70, key_decisions: ['Proactive outreach to FTC', 'Offered free credit monitoring'], consequences: ['Regulatory pressure eased slightly', 'Customer sentiment improved marginally'], turning_points: ['CEO press conference was well received'] },
    { phase_number: 3, phase_title: 'Recovery & Containment', overall_score: 75, key_decisions: ['Published full transparency report', 'Restructured security team'], consequences: ['Stock began recovery', 'Partner relationships stabilized'], turning_points: ['Independent audit announcement restored some trust'] },
  ],
  strengths: [
    { title: 'Empathetic Communication', description: 'Team consistently demonstrated genuine concern for affected individuals', example: 'CEO opening statement acknowledged personal impact on customers before discussing corporate response' },
    { title: 'Transparent Reporting', description: 'Once committed to transparency, the team provided detailed and honest updates', example: 'Published a comprehensive timeline of events including internal failures' },
  ],
  critical_gaps: [
    { title: 'Delayed Regulatory Response', description: 'Initial response to regulatory bodies was too slow', impact: 'Extended investigation timeline and increased potential penalties', example: 'FTC notification came 48 hours after internal discovery' },
    { title: 'Inconsistent Stakeholder Prioritization', description: 'Board and partner communications were deprioritized in favor of media response', impact: 'Key partnership nearly terminated, board confidence shaken', example: 'Global Payments Corp received update 6 hours after media was briefed' },
  ],
  escalation_analysis: { narrative: 'The crisis escalated from high to critical severity during Phase 2 due to delayed regulatory engagement, before de-escalating in Phase 3 following proactive transparency measures.', severity_trajectory: ['high', 'critical', 'high'], containment_assessment: 'The crisis was ultimately contained but at higher cost than necessary. Earlier decisive action could have prevented the severity spike in Phase 2.' },
  recommendations: [
    { priority: 1, title: 'Establish Regulatory Fast-Track Protocol', description: 'Create a pre-approved rapid notification workflow for regulatory bodies', implementation_steps: ['Draft template regulatory notifications', 'Establish 4-hour notification SLA', 'Assign dedicated regulatory liaison'], expected_impact: 'Reduce regulatory response time by 75% and demonstrate good faith compliance' },
    { priority: 2, title: 'Implement Stakeholder Communication Matrix', description: 'Define clear prioritization hierarchy for stakeholder communications during crises', implementation_steps: ['Map all stakeholder groups by impact level', 'Create communication cascading protocol', 'Conduct quarterly stakeholder drills'], expected_impact: 'Ensure no critical stakeholder is deprioritized during response' },
    { priority: 3, title: 'Strengthen Pre-Crisis Monitoring', description: 'Enhance early detection capabilities to identify breaches faster', implementation_steps: ['Deploy advanced threat monitoring', 'Establish 24/7 SOC coverage', 'Regular penetration testing'], expected_impact: 'Reduce breach detection time from weeks to hours' },
  ],
  overall_grade: { grade: 'C+', justification: 'The team showed strong empathy and eventual transparency, but critical delays in regulatory response and inconsistent stakeholder prioritization prevented a higher rating. With targeted improvements in these areas, performance could reach B+ or higher.' },
}

// ─── TYPES ───────────────────────────────────────────────────────────────────
interface JournalistInquiry { journalist_name: string; outlet: string; question: string; deadline: string }
interface BreakingNews { outlet: string; headline: string; timestamp: string; summary: string }
interface PressQuestion { journalist_name: string; question: string }
interface MediaPressure { journalist_inquiries: JournalistInquiry[]; breaking_news: BreakingNews[]; press_conference_questions: PressQuestion[]; media_narrative: string; severity_level: string }
interface BoardComm { sender_name: string; sender_title: string; message: string; urgency: string }
interface PartnerConcern { organization: string; contact_name: string; message: string; business_impact: string }
interface EmployeeComm { source: string; message: string; sentiment: string }
interface RegulatoryNotice { agency: string; subject: string; message: string; deadline: string; compliance_required: string }
interface StakeholderPressure { board_communications: BoardComm[]; partner_concerns: PartnerConcern[]; employee_communications: EmployeeComm[]; regulatory_notices: RegulatoryNotice[]; stakeholder_summary: string; pressure_level: string }
interface ViralPost { platform: string; username: string; content: string; likes: number; shares: number; comments: number; persona_type: string }
interface HashtagCampaign { hashtag: string; status: string; trajectory: string; example_usage: string }
interface InfluencerReaction { name: string; platform: string; followers: string; post_content: string; stance: string }
interface SentimentAnalysis { positive_pct: number; neutral_pct: number; negative_pct: number; hostile_pct: number; narrative: string }
interface SocialMedia { viral_posts: ViralPost[]; hashtag_campaigns: HashtagCampaign[]; influencer_reactions: InfluencerReaction[]; sentiment_analysis: SentimentAnalysis; trending_context: string[]; virality_level: string }
interface EvalDimension { score: number; assessment: string; specific_feedback: string }
interface Evaluation { scores: { timeliness: EvalDimension; transparency: EvalDimension; stakeholder_prioritization: EvalDimension; messaging_consistency: EvalDimension; action_decisiveness: EvalDimension; empathy_tone: EvalDimension }; overall_score: number; critical_gaps: string[]; escalation_recommendation: string; phase_summary: string }
interface PhaseData { phase_number: number; phase_title: string; severity_level: string; media_pressure: MediaPressure; stakeholder_pressure: StakeholderPressure; social_media: SocialMedia; evaluation: Evaluation | null; phase_narrative: string; escalation_status: string; is_final_phase: boolean; next_phase_preview: string }
interface ScoreGrade { score: number; grade: string }
interface PerformanceScores { timeliness: ScoreGrade; transparency: ScoreGrade; stakeholder_prioritization: ScoreGrade; messaging_consistency: ScoreGrade; action_decisiveness: ScoreGrade; empathy_tone: ScoreGrade }
interface RadarPoint { dimension: string; score: number; max: number }
interface TimelineEntry { phase_number: number; phase_title: string; overall_score: number; key_decisions: string[]; consequences: string[]; turning_points: string[] }
interface Strength { title: string; description: string; example: string }
interface CriticalGap { title: string; description: string; impact: string; example: string }
interface EscalationAnalysis { narrative: string; severity_trajectory: string[]; containment_assessment: string }
interface Recommendation { priority: number; title: string; description: string; implementation_steps: string[]; expected_impact: string }
interface OverallGrade { grade: string; justification: string }
interface ReportData { executive_summary: string; performance_scores: PerformanceScores; radar_chart_data: RadarPoint[]; timeline_analysis: TimelineEntry[]; strengths: Strength[]; critical_gaps: CriticalGap[]; escalation_analysis: EscalationAnalysis; recommendations: Recommendation[]; overall_grade: OverallGrade }
interface TeamResponse { statement: string; stakeholder: string; social: string; internal: string }

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function parseAgentResult(result: AIAgentResponse) {
  if (!result.success) return null
  let data = result.response?.result as any
  if (!data) return null
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch {
      const jsonMatch = data.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        try { data = JSON.parse(jsonMatch[1]) } catch { return null }
      } else { return null }
    }
  }
  return data
}

function severityColor(level: string): string {
  const l = (level ?? '').toLowerCase()
  if (l === 'critical') return 'bg-red-500/20 text-red-400 border-red-500/40'
  if (l === 'high') return 'bg-orange-500/20 text-orange-400 border-orange-500/40'
  if (l === 'medium') return 'bg-amber-500/20 text-amber-400 border-amber-500/40'
  return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
}

function severityDot(level: string): string {
  const l = (level ?? '').toLowerCase()
  if (l === 'critical') return 'bg-red-500'
  if (l === 'high') return 'bg-orange-500'
  if (l === 'medium') return 'bg-amber-500'
  return 'bg-emerald-500'
}

function urgencyColor(u: string): string {
  const l = (u ?? '').toLowerCase()
  if (l === 'critical') return 'bg-red-500/20 text-red-400 border-red-500/40'
  if (l === 'high') return 'bg-orange-500/20 text-orange-400 border-orange-500/40'
  return 'bg-amber-500/20 text-amber-400 border-amber-500/40'
}

function sentimentColor(s: string): string {
  const l = (s ?? '').toLowerCase()
  if (l === 'positive') return 'text-emerald-400'
  if (l === 'urgent') return 'text-red-400'
  if (l === 'negative') return 'text-red-400'
  return 'text-amber-400'
}

function escalationIcon(status: string) {
  const l = (status ?? '').toLowerCase()
  if (l === 'escalating') return <FiArrowUp className="h-4 w-4 text-red-400" />
  if (l === 'de-escalating') return <FiArrowDown className="h-4 w-4 text-emerald-400" />
  return <FiMinus className="h-4 w-4 text-amber-400" />
}

function gradeColor(grade: string): string {
  const g = (grade ?? '')[0]?.toUpperCase()
  if (g === 'A') return 'text-emerald-400'
  if (g === 'B') return 'text-blue-400'
  if (g === 'C') return 'text-amber-400'
  if (g === 'D') return 'text-orange-400'
  return 'text-red-400'
}

function gradeBg(grade: string): string {
  const g = (grade ?? '')[0]?.toUpperCase()
  if (g === 'A') return 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30'
  if (g === 'B') return 'from-blue-500/20 to-blue-600/10 border-blue-500/30'
  if (g === 'C') return 'from-amber-500/20 to-amber-600/10 border-amber-500/30'
  if (g === 'D') return 'from-orange-500/20 to-orange-600/10 border-orange-500/30'
  return 'from-red-500/20 to-red-600/10 border-red-500/30'
}

function scoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-400'
  if (score >= 60) return 'text-amber-400'
  return 'text-red-400'
}

function scoreBarColor(score: number): string {
  if (score >= 80) return 'bg-emerald-500'
  if (score >= 60) return 'bg-amber-500'
  return 'bg-red-500'
}

function formatNumber(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K'
  return String(n)
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 text-slate-200">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1 text-slate-200">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2 text-slate-100">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm text-slate-300">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm text-slate-300">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm text-slate-300">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold text-slate-100">{part}</strong> : part)
}

// ─── SVG RADAR CHART ─────────────────────────────────────────────────────────
function RadarChart({ data }: { data: RadarPoint[] }) {
  const safeData = Array.isArray(data) ? data : []
  if (safeData.length < 3) return null
  const cx = 150, cy = 150, maxR = 110
  const n = safeData.length
  const angleStep = (2 * Math.PI) / n
  const startAngle = -Math.PI / 2

  function getPoint(index: number, ratio: number): [number, number] {
    const angle = startAngle + index * angleStep
    return [cx + maxR * ratio * Math.cos(angle), cy + maxR * ratio * Math.sin(angle)]
  }

  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0]
  const dataPoints = safeData.map((d, i) => {
    const ratio = (d?.score ?? 0) / (d?.max || 100)
    return getPoint(i, ratio)
  })
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ') + 'Z'

  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 300 300" className="w-full max-w-[320px]">
        {gridLevels.map((level) => {
          const pts = Array.from({ length: n }, (_, i) => getPoint(i, level))
          const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ') + 'Z'
          return <path key={level} d={path} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="1" />
        })}
        {Array.from({ length: n }, (_, i) => {
          const [ex, ey] = getPoint(i, 1)
          return <line key={i} x1={cx} y1={cy} x2={ex} y2={ey} stroke="rgba(148,163,184,0.1)" strokeWidth="1" />
        })}
        <path d={dataPath} fill="rgba(239,68,68,0.15)" stroke="rgba(239,68,68,0.7)" strokeWidth="2" />
        {dataPoints.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="4" fill="#ef4444" stroke="#1e293b" strokeWidth="2" />)}
        {safeData.map((d, i) => {
          const [lx, ly] = getPoint(i, 1.22)
          return (
            <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#94a3b8" fontSize="10" fontWeight="500">
              {d?.dimension ?? ''}
            </text>
          )
        })}
      </svg>
    </div>
  )
}

// ─── LOADING SKELETON FOR SIMULATION ─────────────────────────────────────────
function SimulationSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <FiLoader className="h-5 w-5 text-red-400 animate-spin" />
        <span className="text-red-400 font-medium animate-pulse">Generating crisis injects...</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-slate-800/50 border-slate-700/50">
            <CardHeader><Skeleton className="h-5 w-3/4 bg-slate-700" /></CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full bg-slate-700" />
              <Skeleton className="h-4 w-5/6 bg-slate-700" />
              <Skeleton className="h-4 w-2/3 bg-slate-700" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Skeleton className="h-32 w-full bg-slate-700" />
    </div>
  )
}

// ─── REPORT LOADING SKELETON ─────────────────────────────────────────────────
function ReportSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3">
        <FiLoader className="h-5 w-5 text-red-400 animate-spin" />
        <span className="text-red-400 font-medium animate-pulse">Analyzing simulation transcript...</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="bg-slate-800/50 border-slate-700/50">
            <CardContent className="pt-6 space-y-3">
              <Skeleton className="h-8 w-1/2 mx-auto bg-slate-700" />
              <Skeleton className="h-4 w-3/4 mx-auto bg-slate-700" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Skeleton className="h-48 w-full bg-slate-700" />
      <Skeleton className="h-32 w-full bg-slate-700" />
    </div>
  )
}

// ─── ERROR BOUNDARY ──────────────────────────────────────────────────────────
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: string }> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200">
          <div className="text-center p-8 max-w-md">
            <FiAlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-slate-400 mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-500 transition-colors">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── SETUP SCREEN ────────────────────────────────────────────────────────────
function SetupScreen({ onLaunch, sampleOn }: {
  onLaunch: (config: { orgName: string; industry: string; crisisType: string; teamRoles: string[]; difficulty: number; totalPhases: number }) => void;
  sampleOn: boolean;
}) {
  const [orgName, setOrgName] = useState('')
  const [industry, setIndustry] = useState('')
  const [crisisType, setCrisisType] = useState('')
  const [teamRoles, setTeamRoles] = useState<string[]>([])
  const [difficulty, setDifficulty] = useState(3)
  const [totalPhases, setTotalPhases] = useState(3)
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    if (sampleOn) {
      setOrgName('Apex Technologies')
      setIndustry('Technology')
      setCrisisType('Data Breach')
      setTeamRoles(['CEO', 'CCO/Communications Director', 'Legal Counsel', 'CISO/CTO'])
      setDifficulty(3)
      setTotalPhases(3)
    } else {
      setOrgName('')
      setIndustry('')
      setCrisisType('')
      setTeamRoles([])
      setDifficulty(3)
      setTotalPhases(3)
    }
  }, [sampleOn])

  const toggleRole = (role: string) => {
    setTeamRoles(prev => prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role])
  }

  const handleLaunch = () => {
    setValidationError('')
    if (!orgName.trim()) { setValidationError('Organization name is required'); return }
    if (!industry) { setValidationError('Please select an industry'); return }
    if (!crisisType) { setValidationError('Please select a crisis type'); return }
    if (teamRoles.length < 2) { setValidationError('Select at least 2 team roles'); return }
    onLaunch({ orgName, industry, crisisType, teamRoles, difficulty, totalPhases })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <FiShield className="h-8 w-8 text-red-500" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Project Firebreak</h1>
          <p className="text-slate-400 mt-2 text-lg">Crisis Simulation Platform</p>
          <p className="text-slate-500 mt-1 text-sm">Prepare your team for high-pressure crisis scenarios with AI-driven simulation</p>
        </div>

        <Card className="bg-slate-900/80 border-slate-700/50 shadow-2xl shadow-red-500/5">
          <CardHeader>
            <CardTitle className="text-slate-200 flex items-center gap-2"><FiSettings className="h-5 w-5 text-red-400" /> Scenario Configuration</CardTitle>
            <CardDescription className="text-slate-400">Define your crisis simulation parameters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label className="text-slate-300">Organization Name</Label>
              <Input className="bg-slate-800/60 border-slate-600/50 text-slate-200 placeholder:text-slate-500 focus:border-red-500/50 focus:ring-red-500/20" placeholder="Enter your organization name" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Industry</Label>
                <Select value={industry} onValueChange={setIndustry}>
                  <SelectTrigger className="bg-slate-800/60 border-slate-600/50 text-slate-200 focus:border-red-500/50"><SelectValue placeholder="Select industry" /></SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {INDUSTRIES.map(ind => <SelectItem key={ind} value={ind} className="text-slate-200 focus:bg-slate-700">{ind}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Crisis Type</Label>
                <Select value={crisisType} onValueChange={setCrisisType}>
                  <SelectTrigger className="bg-slate-800/60 border-slate-600/50 text-slate-200 focus:border-red-500/50"><SelectValue placeholder="Select crisis type" /></SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    {CRISIS_TYPES.map(ct => <SelectItem key={ct} value={ct} className="text-slate-200 focus:bg-slate-700">{ct}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Team Roles <span className="text-slate-500 text-xs">(select at least 2)</span></Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {TEAM_ROLES.map(role => (
                  <button key={role} onClick={() => toggleRole(role)} className={cn("px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-200", teamRoles.includes(role) ? "bg-red-500/20 border-red-500/40 text-red-300" : "bg-slate-800/40 border-slate-600/30 text-slate-400 hover:border-slate-500/50 hover:text-slate-300")}>
                    {teamRoles.includes(role) && <FiCheck className="inline h-3.5 w-3.5 mr-1.5" />}{role}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-slate-300">Difficulty Level</Label>
                <Badge variant="outline" className={cn("text-xs", difficulty >= 4 ? 'border-red-500/40 text-red-400' : difficulty >= 3 ? 'border-amber-500/40 text-amber-400' : 'border-emerald-500/40 text-emerald-400')}>{DIFFICULTY_LABELS[difficulty]}</Badge>
              </div>
              <Slider value={[difficulty]} onValueChange={(v) => setDifficulty(v[0])} min={1} max={5} step={1} className="py-2" />
              <div className="flex justify-between text-xs text-slate-500">
                <span>Introductory</span><span>Catastrophic</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-slate-300">Number of Phases</Label>
              <Select value={String(totalPhases)} onValueChange={(v) => setTotalPhases(Number(v))}>
                <SelectTrigger className="bg-slate-800/60 border-slate-600/50 text-slate-200 focus:border-red-500/50"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="3" className="text-slate-200 focus:bg-slate-700">3 Phases</SelectItem>
                  <SelectItem value="4" className="text-slate-200 focus:bg-slate-700">4 Phases</SelectItem>
                  <SelectItem value="5" className="text-slate-200 focus:bg-slate-700">5 Phases</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {validationError && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                <FiAlertCircle className="h-4 w-4 shrink-0" />{validationError}
              </div>
            )}
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button onClick={handleLaunch} className="bg-red-600 hover:bg-red-500 text-white px-8 py-3 text-base font-semibold transition-all duration-200 shadow-lg shadow-red-500/20 hover:shadow-red-500/30">
              <FiPlay className="h-5 w-5 mr-2" /> Launch Simulation
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}

// ─── MEDIA PRESSURE TAB ─────────────────────────────────────────────────────
function MediaPressureTab({ data }: { data: MediaPressure | undefined }) {
  if (!data) return <p className="text-slate-500 p-4">No media pressure data available.</p>
  const breakingNews = Array.isArray(data?.breaking_news) ? data.breaking_news : []
  const inquiries = Array.isArray(data?.journalist_inquiries) ? data.journalist_inquiries : []
  const pressQuestions = Array.isArray(data?.press_conference_questions) ? data.press_conference_questions : []
  return (
    <ScrollArea className="h-[calc(100vh-440px)] min-h-[400px]">
      <div className="space-y-6 pr-4">
        {breakingNews.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider flex items-center gap-2"><HiOutlineNewspaper className="h-4 w-4" /> Breaking News</h3>
            {breakingNews.map((news, i) => (
              <Card key={i} className="bg-red-500/5 border-red-500/20">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <Badge variant="outline" className="border-red-500/30 text-red-400 text-xs shrink-0">{news?.outlet ?? 'Unknown'}</Badge>
                    <span className="text-xs text-slate-500 shrink-0"><FiClock className="inline h-3 w-3 mr-1" />{news?.timestamp ?? ''}</span>
                  </div>
                  <h4 className="font-semibold text-slate-100 text-sm mb-1">{news?.headline ?? ''}</h4>
                  <p className="text-sm text-slate-400">{news?.summary ?? ''}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {inquiries.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-2"><FiMessageCircle className="h-4 w-4" /> Journalist Inquiries</h3>
            {inquiries.map((inq, i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-200 text-sm">{inq?.journalist_name ?? ''}</span>
                      <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">{inq?.outlet ?? ''}</Badge>
                    </div>
                    <Badge variant="outline" className="border-amber-500/30 text-amber-400 text-xs"><FiClock className="inline h-3 w-3 mr-1" /> {inq?.deadline ?? ''}</Badge>
                  </div>
                  <p className="text-sm text-slate-300 italic">&ldquo;{inq?.question ?? ''}&rdquo;</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {pressQuestions.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2"><FiRadio className="h-4 w-4" /> Press Conference Questions</h3>
            {pressQuestions.map((pq, i) => (
              <div key={i} className="flex items-start gap-3 bg-slate-800/30 rounded-lg p-3 border border-slate-700/30">
                <div className="w-8 h-8 rounded-full bg-slate-700/50 flex items-center justify-center shrink-0"><FiUsers className="h-4 w-4 text-slate-400" /></div>
                <div>
                  <span className="text-xs font-medium text-slate-400">{pq?.journalist_name ?? ''}</span>
                  <p className="text-sm text-slate-300 mt-0.5">{pq?.question ?? ''}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {data?.media_narrative && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Media Narrative</h3>
            <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/30">
              {renderMarkdown(data.media_narrative)}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// ─── STAKEHOLDER PRESSURE TAB ────────────────────────────────────────────────
function StakeholderPressureTab({ data }: { data: StakeholderPressure | undefined }) {
  if (!data) return <p className="text-slate-500 p-4">No stakeholder data available.</p>
  const board = Array.isArray(data?.board_communications) ? data.board_communications : []
  const partners = Array.isArray(data?.partner_concerns) ? data.partner_concerns : []
  const employees = Array.isArray(data?.employee_communications) ? data.employee_communications : []
  const regulatory = Array.isArray(data?.regulatory_notices) ? data.regulatory_notices : []
  return (
    <ScrollArea className="h-[calc(100vh-440px)] min-h-[400px]">
      <div className="space-y-6 pr-4">
        {board.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider flex items-center gap-2"><HiOutlineBuildingOffice2 className="h-4 w-4" /> Board / Executive Communications</h3>
            {board.map((b, i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div><span className="font-medium text-slate-200 text-sm">{b?.sender_name ?? ''}</span><span className="text-slate-500 text-xs ml-2">{b?.sender_title ?? ''}</span></div>
                    <Badge variant="outline" className={cn('text-xs', urgencyColor(b?.urgency ?? ''))}>{b?.urgency ?? 'normal'}</Badge>
                  </div>
                  <p className="text-sm text-slate-300">{b?.message ?? ''}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {partners.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-2"><FiGlobe className="h-4 w-4" /> Partner Concerns</h3>
            {partners.map((p, i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-slate-200 text-sm">{p?.organization ?? ''}</span>
                    <span className="text-slate-500 text-xs">({p?.contact_name ?? ''})</span>
                  </div>
                  <p className="text-sm text-slate-300 mb-2">{p?.message ?? ''}</p>
                  <div className="bg-orange-500/10 border border-orange-500/20 rounded px-2.5 py-1.5">
                    <p className="text-xs text-orange-400"><FiAlertTriangle className="inline h-3 w-3 mr-1" /> Business Impact: {p?.business_impact ?? ''}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {employees.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-2"><FiUsers className="h-4 w-4" /> Employee Communications</h3>
            {employees.map((e, i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-300">{e?.source ?? ''}</span>
                    <Badge variant="outline" className={cn('text-xs border-current', sentimentColor(e?.sentiment ?? ''))}>{e?.sentiment ?? ''}</Badge>
                  </div>
                  <p className="text-sm text-slate-400">{e?.message ?? ''}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {regulatory.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider flex items-center gap-2"><HiOutlineExclamationTriangle className="h-4 w-4" /> Regulatory Notices</h3>
            {regulatory.map((r, i) => (
              <Card key={i} className="bg-red-500/5 border-red-500/20">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="border-red-500/30 text-red-400 text-xs">{r?.agency ?? ''}</Badge>
                    <span className="text-xs text-slate-500"><FiClock className="inline h-3 w-3 mr-1" /> Deadline: {r?.deadline ?? ''}</span>
                  </div>
                  <h4 className="font-semibold text-slate-200 text-sm mb-1">{r?.subject ?? ''}</h4>
                  <p className="text-sm text-slate-300 mb-2">{r?.message ?? ''}</p>
                  <div className="bg-slate-800/40 rounded px-2.5 py-1.5">
                    <p className="text-xs text-slate-400"><FiFileText className="inline h-3 w-3 mr-1" /> Required: {r?.compliance_required ?? ''}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {data?.stakeholder_summary && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Stakeholder Summary</h3>
            <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/30">
              {renderMarkdown(data.stakeholder_summary)}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// ─── SOCIAL MEDIA TAB ────────────────────────────────────────────────────────
function SocialMediaTab({ data }: { data: SocialMedia | undefined }) {
  if (!data) return <p className="text-slate-500 p-4">No social media data available.</p>
  const viralPosts = Array.isArray(data?.viral_posts) ? data.viral_posts : []
  const hashtags = Array.isArray(data?.hashtag_campaigns) ? data.hashtag_campaigns : []
  const influencers = Array.isArray(data?.influencer_reactions) ? data.influencer_reactions : []
  const trending = Array.isArray(data?.trending_context) ? data.trending_context : []
  const sentiment = data?.sentiment_analysis

  return (
    <ScrollArea className="h-[calc(100vh-440px)] min-h-[400px]">
      <div className="space-y-6 pr-4">
        {sentiment && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Sentiment Analysis</h3>
            <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/30">
              <div className="flex h-6 rounded-full overflow-hidden mb-3">
                {(sentiment?.positive_pct ?? 0) > 0 && <div style={{ width: `${sentiment.positive_pct}%` }} className="bg-emerald-500 flex items-center justify-center"><span className="text-[10px] text-white font-bold">{sentiment.positive_pct}%</span></div>}
                {(sentiment?.neutral_pct ?? 0) > 0 && <div style={{ width: `${sentiment.neutral_pct}%` }} className="bg-slate-500 flex items-center justify-center"><span className="text-[10px] text-white font-bold">{sentiment.neutral_pct}%</span></div>}
                {(sentiment?.negative_pct ?? 0) > 0 && <div style={{ width: `${sentiment.negative_pct}%` }} className="bg-orange-500 flex items-center justify-center"><span className="text-[10px] text-white font-bold">{sentiment.negative_pct}%</span></div>}
                {(sentiment?.hostile_pct ?? 0) > 0 && <div style={{ width: `${sentiment.hostile_pct}%` }} className="bg-red-600 flex items-center justify-center"><span className="text-[10px] text-white font-bold">{sentiment.hostile_pct}%</span></div>}
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Positive</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-slate-500 inline-block" /> Neutral</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> Negative</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Hostile</span>
              </div>
              {sentiment?.narrative && <p className="text-sm text-slate-400 mt-3">{sentiment.narrative}</p>}
            </div>
          </div>
        )}

        {viralPosts.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-2"><FiTrendingUp className="h-4 w-4" /> Viral Posts</h3>
            {viralPosts.map((post, i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-blue-500/30 text-blue-400 text-xs">{post?.platform ?? ''}</Badge>
                      <span className="text-sm font-medium text-slate-300">{post?.username ?? ''}</span>
                    </div>
                    <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">{post?.persona_type ?? ''}</Badge>
                  </div>
                  <p className="text-sm text-slate-300 my-3 bg-slate-900/50 rounded-lg p-3 border border-slate-700/30">{post?.content ?? ''}</p>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><FiThumbsUp className="h-3 w-3" /> {formatNumber(post?.likes ?? 0)}</span>
                    <span className="flex items-center gap-1"><FiShare2 className="h-3 w-3" /> {formatNumber(post?.shares ?? 0)}</span>
                    <span className="flex items-center gap-1"><FiMessageCircle className="h-3 w-3" /> {formatNumber(post?.comments ?? 0)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {hashtags.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-purple-400 uppercase tracking-wider flex items-center gap-2"><FiHash className="h-4 w-4" /> Hashtag Campaigns</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {hashtags.map((tag, i) => (
                <div key={i} className="bg-slate-800/40 rounded-lg p-3 border border-slate-700/30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-base font-bold text-purple-300">{tag?.hashtag ?? ''}</span>
                    <Badge variant="outline" className={cn('text-xs', (tag?.status ?? '').toLowerCase() === 'trending' ? 'border-red-500/30 text-red-400' : 'border-amber-500/30 text-amber-400')}>{tag?.status ?? ''}</Badge>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mb-2"><FiTrendingUp className="h-3 w-3" /> {tag?.trajectory ?? ''}</div>
                  <p className="text-xs text-slate-400 italic">&ldquo;{tag?.example_usage ?? ''}&rdquo;</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {influencers.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-2"><FiStar className="h-4 w-4" /> Influencer Reactions</h3>
            {influencers.map((inf, i) => (
              <Card key={i} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-200">{inf?.name ?? ''}</span>
                      <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs">{inf?.platform ?? ''}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">{inf?.followers ?? ''} followers</span>
                      <Badge variant="outline" className={cn('text-xs', (inf?.stance ?? '').toLowerCase() === 'critical' ? 'border-red-500/30 text-red-400' : (inf?.stance ?? '').toLowerCase() === 'supportive' ? 'border-emerald-500/30 text-emerald-400' : 'border-amber-500/30 text-amber-400')}>{inf?.stance ?? ''}</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300">{inf?.post_content ?? ''}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {trending.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Trending Context</h3>
            <div className="flex flex-wrap gap-2">
              {trending.map((t, i) => <Badge key={i} variant="outline" className="border-slate-600 text-slate-400 text-xs">{t}</Badge>)}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// ─── EVALUATION TAB ──────────────────────────────────────────────────────────
function EvaluationTab({ evaluation }: { evaluation: Evaluation | null | undefined }) {
  if (!evaluation) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-500">
        <FiBarChart2 className="h-12 w-12 mb-3 text-slate-600" />
        <p className="text-sm">Evaluation will appear after Phase 1 responses are submitted.</p>
      </div>
    )
  }
  const scores = evaluation?.scores
  const dimensionKeys: { key: keyof Evaluation['scores']; label: string; icon: React.ReactNode }[] = [
    { key: 'timeliness', label: 'Timeliness', icon: <FiClock className="h-4 w-4" /> },
    { key: 'transparency', label: 'Transparency', icon: <FiInfo className="h-4 w-4" /> },
    { key: 'stakeholder_prioritization', label: 'Stakeholder Priority', icon: <FiUsers className="h-4 w-4" /> },
    { key: 'messaging_consistency', label: 'Messaging Consistency', icon: <FiMessageCircle className="h-4 w-4" /> },
    { key: 'action_decisiveness', label: 'Decisiveness', icon: <FiZap className="h-4 w-4" /> },
    { key: 'empathy_tone', label: 'Empathy & Tone', icon: <FiActivity className="h-4 w-4" /> },
  ]
  const criticalGaps = Array.isArray(evaluation?.critical_gaps) ? evaluation.critical_gaps : []

  return (
    <ScrollArea className="h-[calc(100vh-440px)] min-h-[400px]">
      <div className="space-y-6 pr-4">
        <div className="flex items-center gap-4 mb-2">
          <div className="p-4 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50">
            <span className={cn("text-4xl font-bold", scoreColor(evaluation?.overall_score ?? 0))}>{evaluation?.overall_score ?? 0}</span>
            <span className="text-slate-500 text-lg">/100</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-200">Overall Phase Score</h3>
            <p className="text-sm text-slate-400">{evaluation?.phase_summary ?? ''}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {scores && dimensionKeys.map(({ key, label, icon }) => {
            const dim = scores[key]
            return (
              <Card key={key} className="bg-slate-800/50 border-slate-700/50">
                <CardContent className="pt-4 pb-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-slate-300">{icon}<span className="text-xs font-medium">{label}</span></div>
                    <span className={cn("text-lg font-bold", scoreColor(dim?.score ?? 0))}>{dim?.score ?? 0}</span>
                  </div>
                  <div className="w-full bg-slate-700/50 rounded-full h-1.5 mb-2">
                    <div className={cn("h-1.5 rounded-full transition-all duration-500", scoreBarColor(dim?.score ?? 0))} style={{ width: `${dim?.score ?? 0}%` }} />
                  </div>
                  <p className="text-xs text-slate-400 font-medium mb-0.5">{dim?.assessment ?? ''}</p>
                  <p className="text-xs text-slate-500">{dim?.specific_feedback ?? ''}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {criticalGaps.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-red-400 uppercase tracking-wider flex items-center gap-2"><FiAlertTriangle className="h-4 w-4" /> Critical Gaps</h3>
            <div className="space-y-1">
              {criticalGaps.map((gap, i) => (
                <div key={i} className="flex items-start gap-2 bg-red-500/5 rounded p-2 border border-red-500/10">
                  <FiX className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-300">{gap}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {evaluation?.escalation_recommendation && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Escalation Recommendation</h3>
            <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/30">
              {renderMarkdown(evaluation.escalation_recommendation)}
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// ─── SIMULATION SCREEN ──────────────────────────────────────────────────────
function SimulationScreen({ config, phaseResults, responses, currentPhase, loading, simulationComplete, error, onSubmitPhase, onGenerateReport, sampleOn }: {
  config: { orgName: string; industry: string; crisisType: string; teamRoles: string[]; difficulty: number; totalPhases: number };
  phaseResults: PhaseData[];
  responses: TeamResponse[];
  currentPhase: number;
  loading: boolean;
  simulationComplete: boolean;
  error: string;
  onSubmitPhase: (r: TeamResponse) => void;
  onGenerateReport: () => void;
  sampleOn: boolean;
}) {
  const [statement, setStatement] = useState('')
  const [stakeholderReply, setStakeholderReply] = useState('')
  const [socialResponse, setSocialResponse] = useState('')
  const [internalActions, setInternalActions] = useState('')
  const [activeTab, setActiveTab] = useState('media')

  useEffect(() => {
    if (sampleOn) {
      setStatement('We are deeply concerned about the unauthorized access to our systems and take full responsibility for protecting our customers\' data. We have engaged leading cybersecurity experts and are working around the clock to secure all systems.')
      setStakeholderReply('We are providing a full briefing to the board within the hour. All partners will receive direct communication regarding the status of shared data. We are committed to full transparency.')
      setSocialResponse('We hear your concerns and they are valid. Your data security is our highest priority. We are offering free credit monitoring to all affected customers. Updates will be posted every 2 hours. #ApexResponse')
      setInternalActions('1. Immediate security audit of all systems\n2. Engage external forensics team\n3. Activate incident response plan\n4. All-hands briefing at 5pm\n5. Customer support surge staffing authorized')
    }
  }, [sampleOn])

  const currentData = phaseResults.length > 0 ? phaseResults[phaseResults.length - 1] : null

  const handleSubmit = () => {
    onSubmitPhase({ statement, stakeholder: stakeholderReply, social: socialResponse, internal: internalActions })
    setStatement('')
    setStakeholderReply('')
    setSocialResponse('')
    setInternalActions('')
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Top Bar */}
      <div className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-700/50 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <FiShield className="h-5 w-5 text-red-500" />
              <span className="font-bold text-slate-200 hidden sm:inline">Project Firebreak</span>
            </div>
            <Separator orientation="vertical" className="h-6 bg-slate-700" />
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">Phase</span>
              <Badge variant="outline" className="border-red-500/30 text-red-400 font-bold">{currentPhase} / {config.totalPhases}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {currentData && (
              <>
                <Badge variant="outline" className={cn('text-xs', severityColor(currentData?.severity_level ?? ''))}>{(currentData?.severity_level ?? 'unknown').toUpperCase()}</Badge>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  {escalationIcon(currentData?.escalation_status ?? '')}
                  <span className="hidden sm:inline">{currentData?.escalation_status ?? ''}</span>
                </div>
              </>
            )}
            <Badge variant="outline" className="border-slate-600 text-slate-400 text-xs hidden md:flex">{config.orgName} | {config.crisisType}</Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex gap-0">
        {/* Left Sidebar - Phase Timeline */}
        <div className="hidden lg:block w-64 shrink-0 border-r border-slate-800/50 p-4 sticky top-[60px] h-[calc(100vh-60px)]">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Phase Timeline</h3>
          <div className="space-y-1">
            {Array.from({ length: config.totalPhases }, (_, i) => {
              const pNum = i + 1
              const result = phaseResults.find(r => (r?.phase_number ?? 0) === pNum)
              const isActive = pNum === currentPhase
              const isComplete = pNum < currentPhase
              const evalScore = result?.evaluation?.overall_score
              return (
                <div key={pNum} className={cn("flex items-start gap-3 p-2.5 rounded-lg transition-all", isActive ? 'bg-red-500/10 border border-red-500/20' : '')}>
                  <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5", isComplete ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : isActive ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-slate-800 text-slate-500 border border-slate-700')}>
                    {isComplete ? <FiCheck className="h-3.5 w-3.5" /> : pNum}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-xs font-medium truncate", isActive ? 'text-slate-200' : isComplete ? 'text-slate-300' : 'text-slate-500')}>
                      {result?.phase_title ?? `Phase ${pNum}`}
                    </p>
                    {isComplete && typeof evalScore === 'number' && (
                      <p className={cn("text-xs mt-0.5", scoreColor(evalScore))}>{evalScore}/100</p>
                    )}
                    {isActive && !loading && <p className="text-[10px] text-red-400 mt-0.5">In Progress</p>}
                    {isActive && loading && <p className="text-[10px] text-red-400 mt-0.5 animate-pulse">Generating...</p>}
                  </div>
                </div>
              )
            })}
          </div>

          {simulationComplete && (
            <div className="mt-6">
              <Button onClick={onGenerateReport} className="w-full bg-red-600 hover:bg-red-500 text-white text-sm font-semibold">
                <FiFileText className="h-4 w-4 mr-2" /> Generate Report
              </Button>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0 p-4 md:p-6">
          {loading && !currentData ? (
            <SimulationSkeleton />
          ) : currentData ? (
            <div className="space-y-6">
              {/* Phase Header */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-100">Phase {currentData?.phase_number ?? currentPhase}: {currentData?.phase_title ?? ''}</h2>
                </div>
                {currentData?.phase_narrative && (
                  <div className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/30">
                    {renderMarkdown(currentData.phase_narrative)}
                  </div>
                )}
              </div>

              {/* Crisis Injects Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-slate-800/80 border border-slate-700/50 w-full md:w-auto flex">
                  <TabsTrigger value="media" className="data-[state=active]:bg-red-500/20 data-[state=active]:text-red-400 text-slate-400 flex items-center gap-1.5 flex-1 md:flex-none">
                    <FiRadio className="h-4 w-4" /><span className="hidden sm:inline">Media</span>
                  </TabsTrigger>
                  <TabsTrigger value="stakeholder" className="data-[state=active]:bg-amber-500/20 data-[state=active]:text-amber-400 text-slate-400 flex items-center gap-1.5 flex-1 md:flex-none">
                    <FiUsers className="h-4 w-4" /><span className="hidden sm:inline">Stakeholders</span>
                  </TabsTrigger>
                  <TabsTrigger value="social" className="data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400 text-slate-400 flex items-center gap-1.5 flex-1 md:flex-none">
                    <FiTrendingUp className="h-4 w-4" /><span className="hidden sm:inline">Social</span>
                  </TabsTrigger>
                  <TabsTrigger value="evaluation" className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400 text-slate-400 flex items-center gap-1.5 flex-1 md:flex-none">
                    <FiBarChart2 className="h-4 w-4" /><span className="hidden sm:inline">Evaluation</span>
                  </TabsTrigger>
                </TabsList>

                <div className="mt-4">
                  <TabsContent value="media"><MediaPressureTab data={currentData?.media_pressure} /></TabsContent>
                  <TabsContent value="stakeholder"><StakeholderPressureTab data={currentData?.stakeholder_pressure} /></TabsContent>
                  <TabsContent value="social"><SocialMediaTab data={currentData?.social_media} /></TabsContent>
                  <TabsContent value="evaluation"><EvaluationTab evaluation={currentData?.evaluation} /></TabsContent>
                </div>
              </Tabs>

              {/* Next Phase Preview */}
              {currentData?.next_phase_preview && !currentData?.is_final_phase && (
                <div className="bg-amber-500/5 border border-amber-500/15 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-amber-400 text-xs font-semibold mb-1"><FiChevronRight className="h-3.5 w-3.5" /> Next Phase Preview</div>
                  <p className="text-sm text-slate-400">{currentData.next_phase_preview}</p>
                </div>
              )}

              {/* Response Section */}
              {!simulationComplete && !loading && (
                <Card className="bg-slate-900/80 border-slate-700/50">
                  <CardHeader>
                    <CardTitle className="text-slate-200 flex items-center gap-2"><FiSend className="h-5 w-5 text-red-400" /> Team Response</CardTitle>
                    <CardDescription className="text-slate-400">Draft your crisis response across all channels</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-slate-300 text-sm flex items-center gap-1.5"><FiFileText className="h-3.5 w-3.5 text-slate-500" /> Official Statement Draft</Label>
                        <Textarea className="bg-slate-800/60 border-slate-600/50 text-slate-200 placeholder:text-slate-500 min-h-[120px] focus:border-red-500/50 focus:ring-red-500/20" placeholder="Draft your public-facing statement..." value={statement} onChange={(e) => setStatement(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-slate-300 text-sm flex items-center gap-1.5"><FiUsers className="h-3.5 w-3.5 text-slate-500" /> Stakeholder Reply</Label>
                        <Textarea className="bg-slate-800/60 border-slate-600/50 text-slate-200 placeholder:text-slate-500 min-h-[120px] focus:border-red-500/50 focus:ring-red-500/20" placeholder="Draft your response to stakeholders..." value={stakeholderReply} onChange={(e) => setStakeholderReply(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-slate-300 text-sm flex items-center gap-1.5"><FiTrendingUp className="h-3.5 w-3.5 text-slate-500" /> Social Media Response</Label>
                        <Textarea className="bg-slate-800/60 border-slate-600/50 text-slate-200 placeholder:text-slate-500 min-h-[120px] focus:border-red-500/50 focus:ring-red-500/20" placeholder="Draft your social media response..." value={socialResponse} onChange={(e) => setSocialResponse(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-slate-300 text-sm flex items-center gap-1.5"><FiTarget className="h-3.5 w-3.5 text-slate-500" /> Internal Action Decisions</Label>
                        <Textarea className="bg-slate-800/60 border-slate-600/50 text-slate-200 placeholder:text-slate-500 min-h-[120px] focus:border-red-500/50 focus:ring-red-500/20" placeholder="List your internal actions and decisions..." value={internalActions} onChange={(e) => setInternalActions(e.target.value)} />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex items-center justify-between">
                    <p className="text-xs text-slate-500">All 4 response fields should be filled for the best evaluation.</p>
                    <Button onClick={handleSubmit} disabled={loading || (!statement.trim() && !stakeholderReply.trim() && !socialResponse.trim() && !internalActions.trim())} className="bg-red-600 hover:bg-red-500 text-white font-semibold px-6 disabled:opacity-40">
                      {currentData?.is_final_phase ? <><FiCheck className="h-4 w-4 mr-2" /> Complete Simulation</> : <><FiChevronRight className="h-4 w-4 mr-2" /> Submit & Advance Phase</>}
                    </Button>
                  </CardFooter>
                </Card>
              )}

              {/* Loading next phase */}
              {loading && currentData && <SimulationSkeleton />}

              {/* Simulation Complete */}
              {simulationComplete && (
                <Card className="bg-gradient-to-br from-emerald-500/10 to-slate-900 border-emerald-500/20">
                  <CardContent className="pt-6 text-center">
                    <FiCheck className="h-12 w-12 text-emerald-400 mx-auto mb-3" />
                    <h3 className="text-xl font-bold text-slate-100 mb-2">Simulation Complete</h3>
                    <p className="text-sm text-slate-400 mb-4">All phases have been completed. Generate your after-action report for a comprehensive analysis.</p>
                    <Button onClick={onGenerateReport} disabled={loading} className="bg-red-600 hover:bg-red-500 text-white font-semibold px-8">
                      {loading ? <><FiLoader className="h-4 w-4 mr-2 animate-spin" /> Generating...</> : <><FiFileText className="h-4 w-4 mr-2" /> Generate After-Action Report</>}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Mobile generate report button */}
              {simulationComplete && (
                <div className="lg:hidden">
                  <Button onClick={onGenerateReport} disabled={loading} className="w-full bg-red-600 hover:bg-red-500 text-white font-semibold">
                    {loading ? <><FiLoader className="h-4 w-4 mr-2 animate-spin" /> Generating...</> : <><FiFileText className="h-4 w-4 mr-2" /> Generate After-Action Report</>}
                  </Button>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
                  <FiAlertCircle className="h-4 w-4 shrink-0" />{error}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-96 text-slate-500">
              <div className="text-center">
                <FiShield className="h-12 w-12 mx-auto mb-3 text-slate-600" />
                <p>Waiting for simulation data...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── REPORT SCREEN ───────────────────────────────────────────────────────────
function ReportScreen({ data, loading, onRestart }: { data: ReportData | null; loading: boolean; onRestart: () => void }) {
  if (loading) return <div className="min-h-screen bg-slate-950 p-6"><ReportSkeleton /></div>
  if (!data) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-500"><p>No report data.</p></div>

  const perfKeys: { key: keyof PerformanceScores; label: string; icon: React.ReactNode }[] = [
    { key: 'timeliness', label: 'Timeliness', icon: <FiClock className="h-4 w-4" /> },
    { key: 'transparency', label: 'Transparency', icon: <FiInfo className="h-4 w-4" /> },
    { key: 'stakeholder_prioritization', label: 'Stakeholder Priority', icon: <FiUsers className="h-4 w-4" /> },
    { key: 'messaging_consistency', label: 'Messaging', icon: <FiMessageCircle className="h-4 w-4" /> },
    { key: 'action_decisiveness', label: 'Decisiveness', icon: <FiZap className="h-4 w-4" /> },
    { key: 'empathy_tone', label: 'Empathy', icon: <FiActivity className="h-4 w-4" /> },
  ]

  const timeline = Array.isArray(data?.timeline_analysis) ? data.timeline_analysis : []
  const strengths = Array.isArray(data?.strengths) ? data.strengths : []
  const gaps = Array.isArray(data?.critical_gaps) ? data.critical_gaps : []
  const recs = Array.isArray(data?.recommendations) ? data.recommendations : []
  const radarData = Array.isArray(data?.radar_chart_data) ? data.radar_chart_data : []
  const trajectory = Array.isArray(data?.escalation_analysis?.severity_trajectory) ? data.escalation_analysis.severity_trajectory : []

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <div className="bg-slate-900/95 border-b border-slate-700/50 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FiShield className="h-5 w-5 text-red-500" />
            <span className="font-bold text-slate-200">After-Action Report</span>
          </div>
          <Button onClick={onRestart} variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800 text-sm">
            <FiRefreshCw className="h-4 w-4 mr-2" /> New Simulation
          </Button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-8">
        {/* Overall Grade + Executive Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className={cn("md:col-span-1 bg-gradient-to-br border", gradeBg(data?.overall_grade?.grade ?? ''))}>
            <CardContent className="pt-6 flex flex-col items-center justify-center h-full">
              <span className="text-xs uppercase tracking-wider text-slate-400 mb-2">Overall Grade</span>
              <span className={cn("text-6xl font-black", gradeColor(data?.overall_grade?.grade ?? ''))}>{data?.overall_grade?.grade ?? '?'}</span>
              <p className="text-xs text-slate-400 text-center mt-3">{data?.overall_grade?.justification ?? ''}</p>
            </CardContent>
          </Card>
          <Card className="md:col-span-3 bg-slate-900/80 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2"><FiFileText className="h-5 w-5 text-red-400" /> Executive Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {renderMarkdown(data?.executive_summary ?? '')}
            </CardContent>
          </Card>
        </div>

        {/* Performance Scores */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2"><FiAward className="h-5 w-5 text-red-400" /> Performance Scores</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {perfKeys.map(({ key, label, icon }) => {
              const s = data?.performance_scores?.[key]
              return (
                <Card key={key} className="bg-slate-800/50 border-slate-700/50">
                  <CardContent className="pt-4 pb-3">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-slate-300">{icon}<span className="text-sm font-medium">{label}</span></div>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-2xl font-bold", scoreColor(s?.score ?? 0))}>{s?.score ?? 0}</span>
                        <Badge variant="outline" className={cn("text-xs font-bold", gradeColor(s?.grade ?? ''))}>{s?.grade ?? '?'}</Badge>
                      </div>
                    </div>
                    <div className="w-full bg-slate-700/50 rounded-full h-2">
                      <div className={cn("h-2 rounded-full transition-all duration-700", scoreBarColor(s?.score ?? 0))} style={{ width: `${s?.score ?? 0}%` }} />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Radar Chart */}
        {radarData.length >= 3 && (
          <Card className="bg-slate-900/80 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 text-center">Performance Radar</CardTitle>
            </CardHeader>
            <CardContent>
              <RadarChart data={radarData} />
            </CardContent>
          </Card>
        )}

        {/* Timeline Analysis */}
        {timeline.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2"><FiActivity className="h-5 w-5 text-red-400" /> Timeline Analysis</h2>
            <div className="space-y-4">
              {timeline.map((phase, idx) => {
                const kd = Array.isArray(phase?.key_decisions) ? phase.key_decisions : []
                const co = Array.isArray(phase?.consequences) ? phase.consequences : []
                const tp = Array.isArray(phase?.turning_points) ? phase.turning_points : []
                return (
                  <Card key={idx} className="bg-slate-800/50 border-slate-700/50">
                    <CardContent className="pt-4 pb-3">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold", scoreColor(phase?.overall_score ?? 0), 'bg-slate-700/50 border border-slate-600/50')}>{phase?.phase_number ?? idx + 1}</div>
                          <div>
                            <h4 className="font-semibold text-slate-200 text-sm">{phase?.phase_title ?? ''}</h4>
                          </div>
                        </div>
                        <span className={cn("text-xl font-bold", scoreColor(phase?.overall_score ?? 0))}>{phase?.overall_score ?? 0}/100</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-blue-400 uppercase">Key Decisions</p>
                          {kd.map((d, j) => <p key={j} className="text-xs text-slate-400 flex items-start gap-1"><FiChevronRight className="h-3 w-3 text-blue-400 shrink-0 mt-0.5" />{d}</p>)}
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-amber-400 uppercase">Consequences</p>
                          {co.map((c, j) => <p key={j} className="text-xs text-slate-400 flex items-start gap-1"><FiChevronRight className="h-3 w-3 text-amber-400 shrink-0 mt-0.5" />{c}</p>)}
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-purple-400 uppercase">Turning Points</p>
                          {tp.map((t, j) => <p key={j} className="text-xs text-slate-400 flex items-start gap-1"><FiChevronRight className="h-3 w-3 text-purple-400 shrink-0 mt-0.5" />{t}</p>)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        )}

        {/* Strengths & Critical Gaps */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {strengths.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-emerald-400 flex items-center gap-2"><FiCheck className="h-5 w-5" /> Strengths</h2>
              {strengths.map((s, i) => (
                <Card key={i} className="bg-emerald-500/5 border-emerald-500/20">
                  <CardContent className="pt-4 pb-3">
                    <h4 className="font-semibold text-slate-200 text-sm mb-1">{s?.title ?? ''}</h4>
                    <p className="text-sm text-slate-400 mb-2">{s?.description ?? ''}</p>
                    <div className="bg-emerald-500/10 rounded px-2.5 py-1.5 border border-emerald-500/10">
                      <p className="text-xs text-emerald-400">Example: {s?.example ?? ''}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {gaps.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-red-400 flex items-center gap-2"><FiAlertTriangle className="h-5 w-5" /> Critical Gaps</h2>
              {gaps.map((g, i) => (
                <Card key={i} className="bg-red-500/5 border-red-500/20">
                  <CardContent className="pt-4 pb-3">
                    <h4 className="font-semibold text-slate-200 text-sm mb-1">{g?.title ?? ''}</h4>
                    <p className="text-sm text-slate-400 mb-2">{g?.description ?? ''}</p>
                    <div className="bg-red-500/10 rounded px-2.5 py-1.5 border border-red-500/10 mb-2">
                      <p className="text-xs text-red-400">Impact: {g?.impact ?? ''}</p>
                    </div>
                    <p className="text-xs text-slate-500">Example: {g?.example ?? ''}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Escalation Analysis */}
        {data?.escalation_analysis && (
          <Card className="bg-slate-900/80 border-slate-700/50">
            <CardHeader>
              <CardTitle className="text-slate-200 flex items-center gap-2"><FiActivity className="h-5 w-5 text-red-400" /> Escalation Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {renderMarkdown(data.escalation_analysis?.narrative ?? '')}
              {trajectory.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-400 uppercase">Severity Trajectory</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {trajectory.map((sev, i) => (
                      <React.Fragment key={i}>
                        <div className="flex items-center gap-1.5">
                          <div className={cn("w-3 h-3 rounded-full", severityDot(sev))} />
                          <span className="text-sm text-slate-300 capitalize">{sev}</span>
                        </div>
                        {i < trajectory.length - 1 && <FiChevronRight className="h-4 w-4 text-slate-600" />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
              {data.escalation_analysis?.containment_assessment && (
                <div className="bg-slate-800/40 rounded-lg p-3 border border-slate-700/30">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Containment Assessment</p>
                  <p className="text-sm text-slate-300">{data.escalation_analysis.containment_assessment}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Recommendations */}
        {recs.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2"><FiTarget className="h-5 w-5 text-red-400" /> Recommendations</h2>
            <Accordion type="multiple" className="space-y-2">
              {recs.sort((a, b) => (a?.priority ?? 0) - (b?.priority ?? 0)).map((rec, i) => {
                const steps = Array.isArray(rec?.implementation_steps) ? rec.implementation_steps : []
                return (
                  <AccordionItem key={i} value={`rec-${i}`} className="bg-slate-800/50 border border-slate-700/50 rounded-lg overflow-hidden">
                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-slate-800/80">
                      <div className="flex items-center gap-3 text-left">
                        <div className="w-7 h-7 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center text-xs font-bold text-red-400 shrink-0">
                          {rec?.priority ?? i + 1}
                        </div>
                        <span className="text-sm font-medium text-slate-200">{rec?.title ?? ''}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <p className="text-sm text-slate-400 mb-3">{rec?.description ?? ''}</p>
                      {steps.length > 0 && (
                        <div className="space-y-1 mb-3">
                          <p className="text-xs font-semibold text-slate-400 uppercase">Implementation Steps</p>
                          {steps.map((step, j) => (
                            <div key={j} className="flex items-start gap-2 text-sm text-slate-300">
                              <span className="text-red-400 font-mono text-xs mt-0.5">{j + 1}.</span>{step}
                            </div>
                          ))}
                        </div>
                      )}
                      {rec?.expected_impact && (
                        <div className="bg-emerald-500/10 rounded px-2.5 py-1.5 border border-emerald-500/10">
                          <p className="text-xs text-emerald-400">Expected Impact: {rec.expected_impact}</p>
                        </div>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          </div>
        )}

        {/* Restart */}
        <div className="flex justify-center py-8">
          <Button onClick={onRestart} className="bg-red-600 hover:bg-red-500 text-white px-8 py-3 font-semibold">
            <FiRefreshCw className="h-4 w-4 mr-2" /> Start New Simulation
          </Button>
        </div>
      </div>
    </div>
  )
}

// ─── AGENT STATUS PANEL ─────────────────────────────────────────────────────
function AgentStatus({ activeAgentId }: { activeAgentId: string | null }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="fixed bottom-4 right-4 z-40">
      <div className={cn("bg-slate-900/95 backdrop-blur border border-slate-700/50 rounded-lg shadow-xl transition-all duration-300", expanded ? 'w-80' : 'w-auto')}>
        {expanded ? (
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Agents</span>
              <button onClick={() => setExpanded(false)} className="text-slate-500 hover:text-slate-300"><FiChevronDown className="h-4 w-4" /></button>
            </div>
            <div className="space-y-2">
              {AGENTS.map(agent => (
                <div key={agent.id} className="flex items-start gap-2.5">
                  <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", activeAgentId === agent.id ? 'bg-red-500 animate-pulse' : 'bg-emerald-500')} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-300 truncate">{agent.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{agent.purpose}</p>
                  </div>
                </div>
              ))}
            </div>
            <Separator className="my-2 bg-slate-700/50" />
            <p className="text-[10px] text-slate-600 text-center">Powered by Lyzr</p>
          </div>
        ) : (
          <button onClick={() => setExpanded(true)} className="p-2.5 flex items-center gap-2">
            <RiRobot2Line className="h-4 w-4 text-slate-400" />
            {activeAgentId && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
          </button>
        )}
      </div>
    </div>
  )
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────────────
export default function Page() {
  const [screen, setScreen] = useState<'setup' | 'simulation' | 'report'>('setup')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleOn, setSampleOn] = useState(false)

  // Config
  const [config, setConfig] = useState<{ orgName: string; industry: string; crisisType: string; teamRoles: string[]; difficulty: number; totalPhases: number }>({ orgName: '', industry: '', crisisType: '', teamRoles: [], difficulty: 3, totalPhases: 3 })

  // Simulation state
  const [currentPhase, setCurrentPhase] = useState(1)
  const [phaseResults, setPhaseResults] = useState<PhaseData[]>([])
  const [responses, setResponses] = useState<TeamResponse[]>([])
  const [simulationComplete, setSimulationComplete] = useState(false)

  // Report state
  const [reportData, setReportData] = useState<ReportData | null>(null)

  // ─── Launch simulation ─────────────────────────────────────────────────
  const handleLaunch = useCallback(async (cfg: typeof config) => {
    setConfig(cfg)
    setScreen('simulation')
    setLoading(true)
    setError('')
    setActiveAgentId(CRISIS_MANAGER_ID)
    setCurrentPhase(1)
    setPhaseResults([])
    setResponses([])
    setSimulationComplete(false)
    setReportData(null)

    if (sampleOn) {
      // Use sample data
      setPhaseResults([SAMPLE_PHASE])
      setLoading(false)
      setActiveAgentId(null)
      return
    }

    try {
      const message = `CRISIS SIMULATION - PHASE 1\n\nScenario Configuration:\n- Organization: ${cfg.orgName}\n- Industry: ${cfg.industry}\n- Crisis Type: ${cfg.crisisType}\n- Difficulty: ${cfg.difficulty}/5\n- Team Roles: ${cfg.teamRoles.join(', ')}\n- Total Phases: ${cfg.totalPhases}\n\nThis is Phase 1. Generate the initial crisis injects. No previous responses to evaluate.`
      const result = await callAIAgent(message, CRISIS_MANAGER_ID)
      const parsed = parseAgentResult(result)
      if (parsed) {
        setPhaseResults([parsed])
      } else {
        setError('Failed to parse crisis simulation response. Please try again.')
      }
    } catch (err) {
      setError('Failed to start simulation. Please try again.')
    }
    setLoading(false)
    setActiveAgentId(null)
  }, [sampleOn])

  // ─── Submit phase response ────────────────────────────────────────────
  const handleSubmitPhase = useCallback(async (teamResponse: TeamResponse) => {
    const newResponses = [...responses, teamResponse]
    setResponses(newResponses)

    const lastPhase = phaseResults[phaseResults.length - 1]
    const nextPhaseNum = (lastPhase?.phase_number ?? currentPhase) + 1

    // Check if the just-completed phase was final
    if (lastPhase?.is_final_phase) {
      setSimulationComplete(true)
      return
    }

    setCurrentPhase(nextPhaseNum)
    setLoading(true)
    setError('')
    setActiveAgentId(CRISIS_MANAGER_ID)

    try {
      const prevEvalSummary = lastPhase?.evaluation
        ? `Overall Score: ${lastPhase.evaluation.overall_score}/100\nPhase Summary: ${lastPhase.evaluation.phase_summary ?? ''}`
        : 'No evaluation (Phase 1)'

      const message = `CRISIS SIMULATION - PHASE ${nextPhaseNum}\n\nScenario Configuration:\n- Organization: ${config.orgName}\n- Industry: ${config.industry}\n- Crisis Type: ${config.crisisType}\n- Difficulty: ${config.difficulty}/5\n- Team Roles: ${config.teamRoles.join(', ')}\n- Total Phases: ${config.totalPhases}\n\nPrevious Phase ${nextPhaseNum - 1} Results:\nPhase Title: ${lastPhase?.phase_title ?? ''}\nPhase Narrative: ${lastPhase?.phase_narrative ?? ''}\nSeverity: ${lastPhase?.severity_level ?? ''}\nEscalation Status: ${lastPhase?.escalation_status ?? ''}\nEvaluation: ${prevEvalSummary}\n\nTeam Responses to Phase ${nextPhaseNum - 1}:\n- Official Statement: ${teamResponse.statement}\n- Stakeholder Reply: ${teamResponse.stakeholder}\n- Social Media Response: ${teamResponse.social}\n- Internal Actions: ${teamResponse.internal}\n\nGenerate Phase ${nextPhaseNum} crisis injects and evaluate the above responses.${nextPhaseNum >= config.totalPhases ? ' This is the FINAL phase. Set is_final_phase to true.' : ''}`

      const result = await callAIAgent(message, CRISIS_MANAGER_ID)
      const parsed = parseAgentResult(result)
      if (parsed) {
        setPhaseResults(prev => [...prev, parsed])
        if (parsed?.is_final_phase) {
          setSimulationComplete(true)
        }
      } else {
        setError('Failed to parse phase response. Please try again.')
      }
    } catch (err) {
      setError('Failed to advance simulation. Please try again.')
    }
    setLoading(false)
    setActiveAgentId(null)
  }, [responses, phaseResults, currentPhase, config])

  // ─── Generate report ──────────────────────────────────────────────────
  const handleGenerateReport = useCallback(async () => {
    setLoading(true)
    setError('')
    setActiveAgentId(REPORT_AGENT_ID)

    if (sampleOn) {
      setReportData(SAMPLE_REPORT)
      setScreen('report')
      setLoading(false)
      setActiveAgentId(null)
      return
    }

    try {
      const message = `AFTER-ACTION REPORT REQUEST\n\nSimulation Configuration:\n- Organization: ${config.orgName}\n- Industry: ${config.industry}\n- Crisis Type: ${config.crisisType}\n- Difficulty: ${config.difficulty}/5\n- Team Roles: ${config.teamRoles.join(', ')}\n- Total Phases: ${config.totalPhases}\n\nComplete Simulation Transcript:\n${JSON.stringify(phaseResults)}\n\nTeam Responses by Phase:\n${JSON.stringify(responses)}\n\nPlease generate a comprehensive after-action report.`

      const result = await callAIAgent(message, REPORT_AGENT_ID)
      const parsed = parseAgentResult(result)
      if (parsed) {
        setReportData(parsed)
        setScreen('report')
      } else {
        setError('Failed to generate report. Please try again.')
      }
    } catch (err) {
      setError('Failed to generate report. Please try again.')
    }
    setLoading(false)
    setActiveAgentId(null)
  }, [config, phaseResults, responses, sampleOn])

  // ─── Restart ──────────────────────────────────────────────────────────
  const handleRestart = useCallback(() => {
    setScreen('setup')
    setCurrentPhase(1)
    setPhaseResults([])
    setResponses([])
    setSimulationComplete(false)
    setReportData(null)
    setError('')
    setLoading(false)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-200">
        {/* Sample Data Toggle */}
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900/95 backdrop-blur border border-slate-700/50 rounded-lg px-3 py-2 shadow-lg">
          <Label htmlFor="sample-toggle" className="text-xs text-slate-400 cursor-pointer">Sample Data</Label>
          <Switch id="sample-toggle" checked={sampleOn} onCheckedChange={setSampleOn} className="data-[state=checked]:bg-red-500" />
        </div>

        {screen === 'setup' && <SetupScreen onLaunch={handleLaunch} sampleOn={sampleOn} />}

        {screen === 'simulation' && (
          <SimulationScreen
            config={config}
            phaseResults={phaseResults}
            responses={responses}
            currentPhase={currentPhase}
            loading={loading}
            simulationComplete={simulationComplete}
            error={error}
            onSubmitPhase={handleSubmitPhase}
            onGenerateReport={handleGenerateReport}
            sampleOn={sampleOn}
          />
        )}

        {screen === 'report' && <ReportScreen data={reportData} loading={loading} onRestart={handleRestart} />}

        <AgentStatus activeAgentId={activeAgentId} />

        {/* Footer */}
        <div className="text-center py-3 border-t border-slate-800/50">
          <p className="text-[10px] text-slate-600">Powered by Lyzr</p>
        </div>
      </div>
    </ErrorBoundary>
  )
}
