import { getApiKeys, saveApiKeys, JobListing } from '@/actions/job-hunter.actions';
import { prisma } from '@/lib/prisma';

const SERPER_API_BASE = 'https://google.serper.dev';

interface SerperSearchParams {
  q: string;
  gl?: string;
  hl?: string;
  num?: number;
  start?: number;
  type?: 'search' | 'news' | 'places' | 'images' | 'scholar' | 'patents' | 'shopping';
}

interface SerperOrganicResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
  date?: string;
  source?: string;
}

interface SerperResponse {
  searchParameters: {
    q: string;
    type: string;
    engine: string;
  };
  organic: SerperOrganicResult[];
  credits: number;
}

function buildJobSearchQuery(keywords: string[], location?: string, jobType?: string): string {
  const keywordQuery = keywords.join(' OR ');
  const parts = [keywordQuery];

  if (location) {
    parts.push(`location:${location}`);
  }

  if (jobType) {
    parts.push(jobType);
  }

  // Add job-specific search operators
  parts.push('(job OR hiring OR career OR vacancy OR position)');
  parts.push('-(intern OR internship)');

  return parts.join(' ');
}

function calculateMatchScore(job: SerperOrganicResult, keywords: string[]): number {
  const text = `${job.title || ''} ${job.snippet || ''}`.toLowerCase();
  let score = 50; // Base score

  // Keyword matching
  for (const keyword of keywords) {
    if (text.includes(keyword.toLowerCase())) {
      score += 10;
    }
  }

  // Job-specific terms boost
  const jobTerms = ['hiring', 'job', 'career', 'position', 'vacancy', 'apply', 'salary', 'remote', 'full-time', 'developer', 'engineer'];
  for (const term of jobTerms) {
    if (text.includes(term)) {
      score += 3;
    }
  }

  // Company verification signals
  if (text.includes('verified') || text.includes('company') || text.includes('official')) {
    score += 5;
  }

  // Recency boost (if date available)
  if (job.date) {
    try {
      const jobDate = new Date(job.date);
      if (!isNaN(jobDate.getTime())) {
        const daysDiff = (Date.now() - jobDate.getTime()) / (1000 * 60 * 60 * 24);
        if (daysDiff < 7) score += 10;
        else if (daysDiff < 30) score += 5;
      }
    } catch {
      // Ignore invalid date parsing
    }
  }

  return Math.min(score, 98); // Cap at 98
}

// Deduplicate jobs by URL, title+company combo, or normalized title
function deduplicateJobs(jobs: JobListing[]): JobListing[] {
  const seen = new Set<string>();
  const uniqueJobs: JobListing[] = [];

  for (const job of jobs) {
    // Create multiple keys for deduplication
    const urlKey = job.url ? `url:${job.url}` : null;
    const titleCompanyKey = `title-company:${job.title.toLowerCase().trim()}|${job.clientName.toLowerCase().trim()}`;
    const normalizedTitleKey = `norm-title:${job.title.toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 50)}`;

    const keys = [urlKey, titleCompanyKey, normalizedTitleKey].filter(Boolean) as string[];

    const isDuplicate = keys.some(key => seen.has(key));

    if (!isDuplicate) {
      keys.forEach(key => seen.add(key));
      uniqueJobs.push(job);
    }
  }

  return uniqueJobs;
}

function mapToJobListing(result: SerperOrganicResult, keywords: string[], index: number): JobListing {
  const matchScore = calculateMatchScore(result, keywords);

  // Extract company name from title or snippet safely
  let companyName = 'Unknown Company';
  const title = result.title || 'Untitled Job';
  const titleParts = title.split(' - ');

  if (titleParts.length > 1) {
    companyName = titleParts[titleParts.length - 1].trim();
  } else if (result.snippet) {
    const snippetMatch = result.snippet.match(/(?:at|@|company)\s+([A-Z][a-zA-Z0-9\s&.-]+)/i);
    if (snippetMatch) {
      companyName = snippetMatch[1].trim();
    }
  }

  // Determine if remote from title/snippet
  const text = `${title} ${result.snippet || ''}`.toLowerCase();
  const isRemote = text.includes('remote') || text.includes('work from home') || text.includes('wfh') || text.includes('distributed') || text.includes('anywhere');

  // Parse posted date
  let postedDate: string | undefined;
  if (result.date) {
    try {
      const parsedDate = new Date(result.date);
      if (!isNaN(parsedDate.getTime())) {
        postedDate = parsedDate.toISOString();
      }
    } catch {
      // Ignore invalid date
    }
  }

  return {
    id: `serper-${Date.now()}-${index}`,
    title: title,
    clientName: companyName,
    source: 'Serper (Google Search)',
    budget: 'Market Rate', // Not available from search
    postedTime: result.date ? String(result.date) : 'Recently',
    postedDate,
    isRemote,
    matchScore,
    description: result.snippet || result.title || 'No description available for this posting.',
    url: result.link || '',
  };
}

async function getValidSerperKey(): Promise<string> {
  const keys = await getApiKeys();

  if (!keys.serperApiKey) {
    throw new Error('Serper API key not configured. Please add it in API Settings.');
  }

  return keys.serperApiKey;
}

export async function searchJobsWithSerper(
  keywords: string[] = ['react', 'nextjs', 'node'],
  options: {
    location?: string;
    jobType?: string;
    numResults?: number;
  } = {}
): Promise<{ success: boolean; jobs?: JobListing[]; error?: string; creditsUsed?: number }> {
  try {
    const apiKey = await getValidSerperKey();

    const query = buildJobSearchQuery(keywords, options.location, options.jobType);
    const numResults = options.numResults || 20;

    const searchParams: SerperSearchParams = {
      q: query,
      gl: 'us', // Default to US, can be parameterized
      hl: 'en',
      num: numResults,
      type: 'search',
    };

    const response = await fetch(`${SERPER_API_BASE}/search`, {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(searchParams),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[SERPER SEARCH ERROR]:', errorText);

      if (response.status === 401) {
        return { success: false, error: 'Invalid Serper API key. Please check your API key in settings.' };
      }
      if (response.status === 429) {
        return { success: false, error: 'Serper API rate limit exceeded. Please try again later.' };
      }
      if (response.status === 402) {
        return { success: false, error: 'Serper API credits exhausted. Please add credits to your account.' };
      }

      return { success: false, error: `Serper API returned ${response.status}: ${response.statusText}` };
    }

    const data: SerperResponse = await response.json();
    const organicResults = data.organic || [];

    // Filter for actual job postings, but fallback to all results if strict filter yields 0
    let jobResults = organicResults.filter((result) => {
      const text = `${result.title || ''} ${result.snippet || ''}`.toLowerCase();
      const jobIndicators = ['job', 'hiring', 'career', 'position', 'vacancy', 'apply', 'full-time', 'part-time', 'contract', 'remote', 'developer', 'engineer', 'architect'];
      const excludeTerms = ['internship', 'intern', 'course', 'tutorial', 'learn', 'training', 'certification'];

      const hasJobIndicator = jobIndicators.some(term => text.includes(term));
      const hasExcludeTerm = excludeTerms.some(term => text.includes(term));

      return hasJobIndicator && !hasExcludeTerm;
    });

    if (jobResults.length === 0 && organicResults.length > 0) {
      jobResults = organicResults;
    }

    const jobs = jobResults.map((result, index) => mapToJobListing(result, keywords, index));

    // Apply deduplication
    const uniqueJobs = deduplicateJobs(jobs);

    // Sort by match score descending, then by recency (most recent first)
    uniqueJobs.sort((a, b) => {
      // Primary sort: match score descending
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      // Secondary sort: recency (parse postedTime for date comparison)
      const dateA = a.postedTime ? new Date(a.postedTime).getTime() : 0;
      const dateB = b.postedTime ? new Date(b.postedTime).getTime() : 0;
      // If we have valid dates, sort most recent first
      if (dateA && dateB && !isNaN(dateA) && !isNaN(dateB)) {
        return dateB - dateA;
      }
      return 0;
    });

    return {
      success: true,
      jobs: uniqueJobs.slice(0, numResults),
      creditsUsed: data.credits
    };

  } catch (error: any) {
    console.error('[SERPER FETCH ERROR]:', error);
    return { success: false, error: error.message || 'Failed to communicate with Serper API.' };
  }
}

/**
 * Search for jobs on specific job boards using Serper
 */
export async function searchJobsOnBoard(
  board: 'linkedin' | 'indeed' | 'glassdoor' | 'wellfound' | 'github',
  keywords: string[],
  location?: string
): Promise<{ success: boolean; jobs?: JobListing[]; error?: string }> {
  try {
    const apiKey = await getValidSerperKey();

    const boardDomains: Record<string, string> = {
      linkedin: 'linkedin.com/jobs',
      indeed: 'indeed.com',
      glassdoor: 'glassdoor.com/Job',
      wellfound: 'wellfound.com/jobs',
      github: 'github.com/careers',
    };

    const keywordQuery = keywords.join(' OR ');
    const query = `site:${boardDomains[board]} (${keywordQuery}) (job OR hiring OR career)`;

    const searchParams: SerperSearchParams = {
      q: query,
      gl: 'us',
      hl: 'en',
      num: 10,
      type: 'search',
    };

    const response = await fetch(`${SERPER_API_BASE}/search`, {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(searchParams),
    });

    if (!response.ok) {
      return { success: false, error: `Failed to search ${board}` };
    }

    const data: SerperResponse = await response.json();
    const organicResults = data.organic || [];

    const jobs = organicResults.map((result, index) => mapToJobListing(result, keywords, index));

    // Apply deduplication
    const uniqueJobs = deduplicateJobs(jobs);

    // Sort by match score descending, then by recency
    uniqueJobs.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      const dateA = a.postedTime ? new Date(a.postedTime).getTime() : 0;
      const dateB = b.postedTime ? new Date(b.postedTime).getTime() : 0;
      if (dateA && dateB && !isNaN(dateA) && !isNaN(dateB)) {
        return dateB - dateA;
      }
      return 0;
    });

    return { success: true, jobs: uniqueJobs };

  } catch (error: any) {
    console.error(`[SERPER ${board.toUpperCase()} ERROR]:`, error);
    return { success: false, error: error.message };
  }
}

/**
 * Get job details from a specific job posting URL
 */
export async function getJobDetails(url: string): Promise<{ success: boolean; details?: any; error?: string }> {
  try {
    const apiKey = await getValidSerperKey();

    const response = await fetch(`${SERPER_API_BASE}/search`, {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: `site:${new URL(url).hostname} "${url}"`,
        num: 1,
        type: 'search',
      }),
    });

    if (!response.ok) {
      return { success: false, error: 'Failed to fetch job details' };
    }

    const data: SerperResponse = await response.json();
    return { success: true, details: data.organic[0] };

  } catch (error: any) {
    return { success: false, error: error.message };
  }
}