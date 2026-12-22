'use client';

import { useState } from 'react';
import { Target, RefreshCw, Briefcase, Plus, Send, ExternalLink, Activity, Bookmark, FileText, Save, Trash2, ChevronDown, ChevronUp, Filter, X, Loader2, Mail, File, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchMatchingJobs, convertJobToLead, saveJobApplication, getSavedApplications, updateApplicationStatus, saveJobForLater, getSavedJobs, removeSavedJob, searchJobsOnBoardAction, JobListing } from '@/actions/job-hunter.actions';

type ViewMode = 'jobs' | 'saved-jobs' | 'applications';

export default function JobHunterPage() {
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [savedJobs, setSavedJobs] = useState<JobListing[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [apiStatus, setApiStatus] = useState<{ legiit: boolean; upwork: boolean; upworkError?: string; serper?: boolean; serperError?: string } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('jobs');
  const [searchKeywords, setSearchKeywords] = useState('nextjs, react, typescript, tailwind, prisma, nodejs, fullstack');
  const [searchLoading, setSearchLoading] = useState(false);
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  // 1-Click Apply Modal state
  const [applyModalJob, setApplyModalJob] = useState<JobListing | null>(null);
  const [customCoverLetter, setCustomCoverLetter] = useState('');
  const [customResumeUrl, setCustomResumeUrl] = useState('https://codernesthq.online/resume.pdf');
  const [applying, setApplying] = useState(false);

  // Filtering and sorting state
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [minMatchFilter, setMinMatchFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'match' | 'recent' | 'budget'>('match');
  const [remoteFilter, setRemoteFilter] = useState<boolean>(false);
  const [dateFilter, setDateFilter] = useState<string>('all'); // 'all', '3days', 'week', 'month'

  const handleFetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetchMatchingJobs();
      if (response.success && response.jobs) {
        setJobs(response.jobs);
        setApiStatus(response.status || null);
        toast.success(`Found ${response.jobs.length} matching jobs!`);
      } else {
        toast.error(response.error || 'Failed to fetch jobs.');
      }
    } catch (error) {
      toast.error('An unexpected error occurred while fetching jobs.');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToLead = async (job: JobListing) => {
    setProcessingId(job.id);
    try {
      const response = await convertJobToLead(job);
      if (response.success) {
        toast.success(`Successfully converted "${job.clientName}" into a CRM Lead!`);
        setJobs(jobs.filter(j => j.id !== job.id));
      } else {
        toast.error(response.error || 'Failed to convert to lead.');
      }
    } catch (error) {
      toast.error('An unexpected error occurred during conversion.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleSendProposal = (job: JobListing) => {
    if (job.url) {
      window.open(job.url, '_blank');
    } else {
      toast.error('No direct URL available for this job.');
    }
  };

  const handleOpenApplyModal = (job: JobListing) => {
    setApplyModalJob(job);
    setCustomCoverLetter(`Hi ${job.clientName || 'Hiring Manager'},

I'm excited to apply for the "${job.title}" position. With my expertise in Next.js, React, TypeScript, Tailwind CSS, Prisma, and full-stack development, I'm confident I can deliver high-quality results for your project.

I've worked on similar projects involving modern web applications, API integrations, and scalable architectures. My portfolio at CoderNestHQ demonstrates my ability to build production-ready solutions.

I'd love to discuss how I can contribute to your team. Available for a quick call this week.

Best regards,
Md. Mukit Hasan
CoderNestHQ
mdmukithasan689@gmail.com`);
    setCustomResumeUrl('https://codernesthq.online/resume.pdf');
  };

  const handleSaveJob = async (job: JobListing) => {
    setProcessingId(job.id);
    try {
      const response = await saveJobForLater(job);
      if (response.success) {
        toast.success(`Saved "${job.title}" for later!`);
        setJobs(jobs.filter(j => j.id !== job.id));
      } else {
        toast.error(response.error || 'Failed to save job.');
      }
    } catch (error) {
      toast.error('An unexpected error occurred.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleApplyToJob = async (job: JobListing, coverLetter: string, resumeUrl: string) => {
    setProcessingId(job.id);
    try {
      const response = await saveJobApplication(job, coverLetter, resumeUrl);
      if (response.success) {
        toast.success(`Applied to "${job.title}"!`);
        setJobs(jobs.filter(j => j.id !== job.id));
        // Refresh applications
        const appsRes = await getSavedApplications();
        if (appsRes.success) setApplications(appsRes.applications || []);
      } else {
        toast.error(response.error || 'Failed to apply.');
      }
    } catch (error) {
      toast.error('An unexpected error occurred.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleLoadSavedJobs = async () => {
    const response = await getSavedJobs();
    if (response.success) {
      setSavedJobs(response.jobs || []);
    } else {
      toast.error(response.error || 'Failed to load saved jobs.');
    }
  };

  const handleLoadApplications = async () => {
    const response = await getSavedApplications();
    if (response.success) {
      setApplications(response.applications || []);
    } else {
      toast.error(response.error || 'Failed to load applications.');
    }
  };

  const handleRemoveSavedJob = async (jobId: string) => {
    const response = await removeSavedJob(jobId);
    if (response.success) {
      toast.success('Removed from saved jobs.');
      setSavedJobs(savedJobs.filter(j => j.id !== jobId));
    } else {
      toast.error(response.error || 'Failed to remove job.');
    }
  };

  const handleSearchOnBoard = async (board: 'linkedin' | 'indeed' | 'glassdoor' | 'wellfound' | 'github') => {
    setSearchLoading(true);
    const keywords = searchKeywords.split(',').map(k => k.trim()).filter(Boolean);
    const response = await searchJobsOnBoardAction(board, keywords);
    if (response.success && response.jobs) {
      setJobs(prev => [...prev, ...response.jobs!]);
      toast.success(`Found ${response.jobs.length} jobs on ${board}!`);
    } else {
      toast.error(response.error || `Failed to search ${board}.`);
    }
    setSearchLoading(false);
  };

  const handleUpdateApplicationStatus = async (appId: string, status: 'applied' | 'interview' | 'offer' | 'rejected' | 'withdrawn') => {
    const response = await updateApplicationStatus(appId, status);
    if (response.success) {
      toast.success(`Application status updated to ${status}!`);
      setApplications(applications.map(a => a.id === appId ? { ...a, status } : a));
    } else {
      toast.error(response.error || 'Failed to update status.');
    }
  };

  const handleViewModeChange = async (mode: ViewMode) => {
    setViewMode(mode);
    if (mode === 'saved-jobs') await handleLoadSavedJobs();
    if (mode === 'applications') await handleLoadApplications();
  };

  const toggleExpand = (jobId: string) => {
    setExpandedJobId(expandedJobId === jobId ? null : jobId);
  };

  // Filter and sort jobs
  const filteredJobs = jobs
    .filter(job => {
      if (sourceFilter !== 'all' && job.source !== sourceFilter) return false;
      if (job.matchScore < minMatchFilter) return false;
      if (remoteFilter && !job.isRemote) return false;
      if (dateFilter !== 'all' && job.postedDate) {
        const jobDate = new Date(job.postedDate);
        const now = new Date();
        const diffDays = (now.getTime() - jobDate.getTime()) / (1000 * 60 * 60 * 24);
        if (dateFilter === '3days' && diffDays > 3) return false;
        if (dateFilter === 'week' && diffDays > 7) return false;
        if (dateFilter === 'month' && diffDays > 30) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'match') return b.matchScore - a.matchScore;
      if (sortBy === 'recent') {
        // Sort by posted date - most recent first
        const dateA = a.postedDate ? new Date(a.postedDate).getTime() : 0;
        const dateB = b.postedDate ? new Date(b.postedDate).getTime() : 0;
        return dateB - dateA;
      }
      if (sortBy === 'budget') {
        // Extract numeric budget for sorting
        const budgetA = parseFloat(a.budget.replace(/[^0-9.]/g, '')) || 0;
        const budgetB = parseFloat(b.budget.replace(/[^0-9.]/g, '')) || 0;
        return budgetB - budgetA;
      }
      return 0;
    });

  const statusColors: Record<string, string> = {
    applied: 'bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
    interview: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400',
    offer: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
    rejected: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400',
    withdrawn: 'bg-slate-100 text-slate-700 dark:bg-slate-500/10 dark:text-slate-400',
    saved: 'bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400',
  };

  return (
    <>
      <div className="space-y-8 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Target className="w-8 h-8 text-emerald-500" />
            Job & Client Hunter
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Automatically scout for high-ticket projects matching your tech stack across external platforms.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          {apiStatus && (
            <div className="flex flex-wrap gap-2">
              <div className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
                <span className="relative flex h-2.5 w-2.5">
                  {apiStatus.legiit ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </>
                  ) : (
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-500"></span>
                  )}
                </span>
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {apiStatus.legiit ? 'Legiit API Connected' : 'Legiit Mock'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
                <span className="relative flex h-2.5 w-2.5">
                  {apiStatus.upwork ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </>
                  ) : (
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-500"></span>
                  )}
                </span>
                <span className="text-slate-600 dark:text-slate-300 font-medium" title={apiStatus.upworkError}>
                  {apiStatus.upwork ? 'Upwork Connected' : 'Upwork Mock / Error'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
                <span className="relative flex h-2.5 w-2.5">
                  {apiStatus.serper ? (
                    <>
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </>
                  ) : (
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-yellow-500"></span>
                  )}
                </span>
                <span className="text-slate-600 dark:text-slate-300 font-medium" title={apiStatus.serperError}>
                  {apiStatus.serper ? 'Serper (Google Search) Connected' : 'Serper Not Configured'}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="text"
              value={searchKeywords}
              onChange={(e) => setSearchKeywords(e.target.value)}
              placeholder="Keywords (comma-separated)"
              className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              onClick={handleFetchJobs}
              disabled={loading}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 whitespace-nowrap"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Scanning...' : 'Run Hunt'}
            </button>
          </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="flex gap-2 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
        <button
          onClick={() => handleViewModeChange('jobs')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'jobs' ? 'bg-white dark:bg-slate-900 shadow-sm text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          Discovered Jobs ({jobs.length})
        </button>
        <button
          onClick={() => handleViewModeChange('saved-jobs')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'saved-jobs' ? 'bg-white dark:bg-slate-900 shadow-sm text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          Saved Jobs ({savedJobs.length})
        </button>
        <button
          onClick={() => handleViewModeChange('applications')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${viewMode === 'applications' ? 'bg-white dark:bg-slate-900 shadow-sm text-emerald-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          My Applications ({applications.length})
        </button>
      </div>

      {/* Quick Search Buttons */}
      {viewMode === 'jobs' && (
        <div className="flex flex-wrap gap-2">
          {['linkedin', 'indeed', 'glassdoor', 'wellfound', 'github'].map((board) => (
            <button
              key={board}
              onClick={() => handleSearchOnBoard(board as any)}
              disabled={searchLoading}
              className="px-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-white/10 rounded-lg text-slate-700 dark:text-slate-300 font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              <Briefcase className="w-4 h-4" />
              Search {board.charAt(0).toUpperCase() + board.slice(1)}
              {searchLoading && <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />}
            </button>
          ))}
        </div>
      )}

      {/* Main Content Area */}
      <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden">
        {viewMode === 'jobs' && jobs.length === 0 && !loading && (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Activity className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No jobs found yet</h3>
            <p className="text-slate-500 max-w-md mx-auto mb-6">
              Run a manual hunt to scan platforms for jobs matching your skills. Configure API keys in settings for real data.
            </p>
            <button
              onClick={handleFetchJobs}
              disabled={loading}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-900 dark:text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Start Scan
            </button>
          </div>
        )}

        {viewMode === 'jobs' && jobs.length > 0 && (
          <div>
            {/* Filtering Controls */}
            <div className="p-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/50 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="pl-10 pr-8 py-2 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                  >
                    <option value="all">All Sources</option>
                    <option value="Serper (Google Search)">Serper (Google Search)</option>
                    <option value="Legiit">Legiit</option>
                    <option value="Upwork">Upwork</option>
                    <option value="Fiverr">Fiverr</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Indeed">Indeed</option>
                    <option value="Glassdoor">Glassdoor</option>
                    <option value="Wellfound">Wellfound</option>
                    <option value="GitHub">GitHub</option>
                  </select>
                </div>
                <div className="relative">
                  <select
                    value={minMatchFilter}
                    onChange={(e) => setMinMatchFilter(Number(e.target.value))}
                    className="pl-3 pr-8 py-2 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                  >
                    <option value={0}>Min Match: Any</option>
                    <option value={50}>Min Match: 50%</option>
                    <option value={60}>Min Match: 60%</option>
                    <option value={70}>Min Match: 70%</option>
                    <option value={80}>Min Match: 80%</option>
                    <option value={90}>Min Match: 90%</option>
                  </select>
                </div>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="pl-3 pr-8 py-2 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                  >
                    <option value="match">Sort: Best Match</option>
                    <option value="recent">Sort: Most Recent</option>
                    <option value="budget">Sort: Highest Budget</option>
                  </select>
                </div>
                <div className="relative">
                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="pl-3 pr-8 py-2 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
                  >
                    <option value="all">Any Date</option>
                    <option value="3days">Last 3 Days</option>
                    <option value="week">Last Week</option>
                    <option value="month">Last Month</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={remoteFilter}
                    onChange={(e) => setRemoteFilter(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <label className="text-sm text-slate-700 dark:text-slate-300 cursor-pointer">Remote Only</label>
                </div>
              </div>
              {(sourceFilter !== 'all' || minMatchFilter > 0 || sortBy !== 'match' || remoteFilter || dateFilter !== 'all') && (
                <button
                  onClick={() => {
                    setSourceFilter('all');
                    setMinMatchFilter(0);
                    setSortBy('match');
                    setRemoteFilter(false);
                    setDateFilter('all');
                  }}
                  className="text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 font-medium flex items-center gap-1"
                >
                  <X className="w-4 h-4" />
                  Clear Filters
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-white/10">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Project Details</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">Platform</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">Budget</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">Match Score</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 dark:text-white text-base mb-1 cursor-pointer" onClick={() => toggleExpand(job.id)}>
                        {job.title} {expandedJobId === job.id ? <ChevronUp className="w-4 h-4 inline ml-1" /> : <ChevronDown className="w-4 h-4 inline ml-1" />}
                      </div>
                      <div className="text-sm text-slate-500 mb-2">{job.clientName} • Posted {job.postedTime}</div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                        {job.description}
                      </p>
                      {expandedJobId === job.id && job.url && (
                        <a href={job.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300">
                          <ExternalLink className="w-3.5 h-3.5" />
                          View original posting
                        </a>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top pt-5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                        <Briefcase className="w-3.5 h-3.5" />
                        {job.source}
                      </span>
                    </td>
                    <td className="px-6 py-4 align-top pt-5 whitespace-nowrap font-medium text-emerald-600 dark:text-emerald-400">
                      {job.budget}
                    </td>
                    <td className="px-6 py-4 align-top pt-5">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${job.matchScore >= 90 ? 'bg-emerald-500' : job.matchScore >= 75 ? 'bg-yellow-500' : 'bg-orange-500'}`}
                            style={{ width: `${job.matchScore}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          {job.matchScore}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 align-top pt-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleConvertToLead(job)}
                          disabled={processingId === job.id}
                          className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 dark:text-blue-400 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-lg transition-colors"
                          title="Convert to CRM Lead"
                        >
                          {processingId === job.id ? (
                            <div className="w-5 h-5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                          ) : (
                            <Plus className="w-5 h-5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleSaveJob(job)}
                          disabled={processingId === job.id}
                          className="p-2 text-purple-600 bg-purple-50 hover:bg-purple-100 dark:text-purple-400 dark:bg-purple-500/10 dark:hover:bg-purple-500/20 rounded-lg transition-colors"
                          title="Save for Later"
                        >
                          {processingId === job.id ? (
                            <div className="w-5 h-5 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                          ) : (
                            <Bookmark className="w-5 h-5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleOpenApplyModal(job)}
                          className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 rounded-lg transition-colors"
                          title="1-Click Apply & Track"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleSendProposal(job)}
                          className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:text-indigo-400 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 rounded-lg transition-colors"
                          title="Open Original Posting"
                        >
                          <ExternalLink className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        )}

        {viewMode === 'saved-jobs' && savedJobs.length === 0 && (
          <div className="p-12 text-center">
            <Bookmark className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No saved jobs</h3>
            <p className="text-slate-500">Save jobs from the Discovered Jobs tab to review later.</p>
          </div>
        )}

        {viewMode === 'saved-jobs' && savedJobs.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-white/10">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Job</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Company</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Source</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Match</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {savedJobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{job.title}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{job.clientName}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 text-xs bg-slate-100 dark:bg-slate-800 rounded">{job.source}</span>
                    </td>
                    <td className="px-6 py-4 font-medium text-emerald-600 dark:text-emerald-400">{job.matchScore}%</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenApplyModal(job)} className="px-3 py-1.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center gap-1.5" title="Apply to this job">
                          <Send className="w-4 h-4" />
                          Apply
                        </button>
                        <a href={job.url || '#'} target="_blank" rel="noopener noreferrer" className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 rounded-lg" title="View Original Posting">View</a>
                        <button onClick={() => handleRemoveSavedJob(job.id)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-500/10 dark:hover:bg-red-500/20 rounded-lg" title="Remove"><Trash2 className="w-5 h-5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {viewMode === 'applications' && applications.length === 0 && (
          <div className="p-12 text-center">
            <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No applications yet</h3>
            <p className="text-slate-500">Apply to jobs from the Discovered Jobs tab to track them here.</p>
          </div>
        )}

        {viewMode === 'applications' && applications.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-white/10">
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Position</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Company</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Source</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Applied</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400">Status</th>
                  <th className="px-6 py-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">{app.jobTitle}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{app.companyName}</td>
                    <td className="px-6 py-4"><span className="px-2 py-1 text-xs bg-slate-100 dark:bg-slate-800 rounded">{app.source}</span></td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(app.appliedAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${statusColors[app.status] || 'bg-slate-100 text-slate-700'}`}>
                        {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateApplicationStatus(app.id, e.target.value as any)}
                          className="px-3 py-1.5 text-sm border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 rounded-lg"
                        >
                          <option value="applied">Applied</option>
                          <option value="interview">Interview</option>
                          <option value="offer">Offer</option>
                          <option value="rejected">Rejected</option>
                          <option value="withdrawn">Withdrawn</option>
                        </select>
                        {app.jobUrl && (
                          <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" className="p-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 rounded-lg" title="View Job">View</a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </div>

      {/* 1-Click Apply Modal */}
      {applyModalJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => { setApplyModalJob(null); setCustomCoverLetter(''); }}>
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">1-Click Apply</h2>
              <button onClick={() => { setApplyModalJob(null); setCustomCoverLetter(''); }} className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{applyModalJob.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm">{applyModalJob.clientName} • {applyModalJob.source} • {applyModalJob.budget}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="w-16 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${applyModalJob.matchScore >= 90 ? 'bg-emerald-500' : applyModalJob.matchScore >= 75 ? 'bg-yellow-500' : 'bg-orange-500'}`}
                      style={{ width: `${applyModalJob.matchScore}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{applyModalJob.matchScore}% Match</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cover Letter</label>
                <textarea
                  value={customCoverLetter}
                  onChange={(e) => setCustomCoverLetter(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
                  placeholder="Write your cover letter here..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Resume / Portfolio URL</label>
                <input
                  type="url"
                  value={customResumeUrl}
                  onChange={(e) => setCustomResumeUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
                  placeholder="https://your-portfolio.com or https://linkedin.com/in/yourprofile"
                />
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4 border border-slate-200 dark:border-white/10">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  <strong>Note:</strong> This saves your application locally in CoderNestHQ for tracking. You'll still need to apply directly on the platform (Upwork, Legiit, etc.) using the "Open to Apply" button on the job card.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200 dark:border-white/10 flex justify-end gap-3">
              <button
                onClick={() => { setApplyModalJob(null); setCustomCoverLetter(''); }}
                className="px-6 py-2.5 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  handleApplyToJob(applyModalJob, customCoverLetter, customResumeUrl);
                  setApplyModalJob(null);
                  setCustomCoverLetter('');
                }}
                disabled={applying}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {applying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Applying...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Apply & Track
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}