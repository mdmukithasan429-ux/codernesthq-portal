'use server';

import fs from 'fs/promises';
import path from 'path';
import { prisma } from '@/lib/prisma';
import { fetchLegiitLeads } from '@/services/legiit.service';
import { fetchUpworkJobs } from '@/services/upwork.service';
import { searchJobsWithSerper, searchJobsOnBoard } from '@/services/serper.service';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';

const KEYS_FILE_PATH = path.join(process.cwd(), 'data', 'api-keys.json');

export interface ApiKeys {
  upworkApiKey: string;
  upworkAccessToken?: string;
  upworkRefreshToken?: string;
  upworkTokenExpiry?: number; // UNIX timestamp
  legiitApiKey: string;
  fiverrWebhookUrl: string;
  serperApiKey: string;
}

// 1. Get API Keys
export async function getApiKeys(): Promise<ApiKeys> {
  try {
    const data = await fs.readFile(KEYS_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, return empty strings
    return { upworkApiKey: '', legiitApiKey: '', fiverrWebhookUrl: '', serperApiKey: '' };
  }
}

// 2. Save API Keys
export async function saveApiKeys(keys: ApiKeys) {
  try {
    // Ensure directory exists
    const dir = path.dirname(KEYS_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    
    await fs.writeFile(KEYS_FILE_PATH, JSON.stringify(keys, null, 2), 'utf-8');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to save API keys:', error);
    return { success: false, error: error.message };
  }
}

export interface JobListing {
  id: string;
  title: string;
  clientName: string;
  source: string;
  budget: string;
  postedTime: string;
  postedDate?: string;
  matchScore: number;
  description: string;
  url?: string;
  isRemote?: boolean;
}

// 3. Fetch/Simulate Matching Jobs
export async function fetchMatchingJobs(): Promise<{ success: boolean; jobs?: JobListing[]; error?: string; status?: { legiit: boolean; upwork: boolean; upworkError?: string; serper: boolean; serperError?: string } }> {
  try {
    // Check if we have keys (simulate API check)
    const keys = await getApiKeys();
    
    // Check ENV variables as well
    const envLegiitKey = process.env.LEGIIT_API_TOKEN;
    const finalLegiitKey = keys.legiitApiKey || envLegiitKey;
    
    const isConfigured = keys.upworkApiKey || finalLegiitKey || keys.fiverrWebhookUrl;

    if (!isConfigured) {
      return { success: false, error: 'No API keys configured. Please configure integrations first.' };
    }

    let allJobs: JobListing[] = [];

    // 1. Fetch REAL Legiit Leads if key is available
    let legiitStatus = false;
    if (finalLegiitKey) {
      const legiitJobs = await fetchLegiitLeads(finalLegiitKey);
      if (legiitJobs.length > 0) {
        allJobs = [...allJobs, ...legiitJobs];
      }
      legiitStatus = true; // Key exists, status is active
    }

    // 2. Fetch REAL Upwork Jobs if tokens exist
    let upworkStatus = false;
    let upworkErrorMsg = undefined;
    
    if (keys.upworkAccessToken) {
      const upworkRes = await fetchUpworkJobs(['nextjs', 'react', 'prisma', 'tailwind']);
      
      if (upworkRes.success && upworkRes.jobs) {
        allJobs = [...allJobs, ...upworkRes.jobs];
        upworkStatus = true;
      } else if (upworkRes.status === 403) {
        // Pending review or disabled
        upworkStatus = false;
        upworkErrorMsg = upworkRes.error;
      } else {
        upworkStatus = false;
        upworkErrorMsg = upworkRes.error || 'Failed to connect to Upwork API.';
      }
    } else if (keys.upworkApiKey) {
      // API Key exists but not connected via OAuth
      upworkErrorMsg = 'Upwork API Key found, but not connected via OAuth. Please go to API Settings and connect.';
    }

    if (keys.fiverrWebhookUrl) {
      allJobs.push({
        id: `fiv-${Date.now()}-3`,
        title: 'Custom Admin Dashboard with Analytics',
        clientName: 'E-commerce Brand',
        source: 'Fiverr',
        budget: '$2,500',
        postedTime: '3 hours ago',
        matchScore: 92,
        description: 'Looking to build a custom admin panel to track our KPIs. Prefer Next.js App Router.'
      });
    }

    // 3. Fetch jobs via Serper (Google Search) if API key is configured
    let serperStatus = false;
    let serperErrorMsg = undefined;

    if (keys.serperApiKey) {
      try {
        const serperRes = await searchJobsWithSerper(
          ['nextjs', 'react', 'prisma', 'tailwind', 'typescript', 'nodejs', 'fullstack'],
          { location: 'remote', numResults: 20 }
        );

        if (serperRes.success && serperRes.jobs) {
          allJobs = [...allJobs, ...serperRes.jobs];
          serperStatus = true;
        } else {
          serperStatus = false;
          serperErrorMsg = serperRes.error || 'Failed to fetch jobs from Serper.';
        }
      } catch (error: any) {
        serperStatus = false;
        serperErrorMsg = error.message || 'Serper search failed.';
      }
    }

    return {
      success: true,
      jobs: allJobs,
      status: {
        legiit: legiitStatus,
        upwork: upworkStatus,
        upworkError: upworkErrorMsg,
        serper: serperStatus,
        serperError: serperErrorMsg
      }
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 4. Convert Job to CRM Lead
export async function convertJobToLead(job: JobListing) {
  try {
    // Generate a mock email for the client based on their name to simulate contact info extraction
    const mockEmail = `${job.clientName.replace(/\s+/g, '.').toLowerCase().replace(/[^a-z0-9.]/g, '')}@example.com`;
    
    // Check if lead already exists
    const existing = await prisma.lead.findFirst({
      where: { email: mockEmail }
    });

    if (existing) {
      return { success: false, error: 'Lead already exists in CRM.' };
    }

    const newLead = await prisma.lead.create({
      data: {
        name: job.clientName.split(' (')[0], // Remove (via Upwork) if present
        email: mockEmail,
        source: `Job Hunter (${job.source})`,
        message: `Job Title: ${job.title}\nBudget: ${job.budget}\nMatch Score: ${job.matchScore}%\n\nDescription:\n${job.description}`,
        status: 'new'
      }
    });

    return { success: true, lead: newLead };
  } catch (error: any) {
    console.error('Convert Job Error:', error);
    return { success: false, error: error.message || 'Failed to convert job to lead.' };
  }
}

// 5. Search jobs on specific job boards via Serper
export async function searchJobsOnBoardAction(
  board: 'linkedin' | 'indeed' | 'glassdoor' | 'wellfound' | 'github',
  keywords: string[] = ['nextjs', 'react', 'typescript']
): Promise<{ success: boolean; jobs?: JobListing[]; error?: string }> {
  try {
    const keys = await getApiKeys();

    if (!keys.serperApiKey) {
      return { success: false, error: 'Serper API key not configured.' };
    }

    return await searchJobsOnBoard(board, keywords);
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// 6. Save job application to database
export async function saveJobApplication(
  job: JobListing,
  coverLetter?: string,
  resumeUrl?: string,
  userInfo?: { fullName: string; email: string; phone?: string }
) {
  try {
    // Get current user session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, error: 'Unauthorized. Please sign in to apply for jobs.' };
    }
    const userId = session.user.id;

    // Use provided user info or defaults
    const fullName = userInfo?.fullName || 'Anonymous Applicant';
    const email = userInfo?.email || 'no-email@example.com';
    const phone = userInfo?.phone || '';

    const application = await prisma.application.create({
      data: {
        userId,
        jobId: job.id,
        fullName,
        email,
        phone,
        coverLetter: coverLetter || '',
        resumeUrl: resumeUrl || '',
        status: 'applied',
        appliedAt: new Date(),
      }
    });

    return { success: true, application };
  } catch (error: any) {
    console.error('Save Application Error:', error);
    return { success: false, error: error.message || 'Failed to save application.' };
  }
}

// 7. Get saved applications
export async function getSavedApplications() {
  try {
    const applications = await prisma.application.findMany({
      orderBy: { appliedAt: 'desc' }
    });

    return { success: true, applications };
  } catch (error: any) {
    console.error('Get Applications Error:', error);
    return { success: false, error: error.message || 'Failed to fetch applications.' };
  }
}

// 8. Update application status
export async function updateApplicationStatus(applicationId: string, status: 'applied' | 'interview' | 'offer' | 'rejected' | 'withdrawn') {
  try {
    const application = await prisma.application.update({
      where: { id: applicationId },
      data: { status }
    });

    return { success: true, application };
  } catch (error: any) {
    console.error('Update Application Error:', error);
    return { success: false, error: error.message || 'Failed to update application.' };
  }
}

// 9. Save job for later
export async function saveJobForLater(job: JobListing) {
  try {
    // Generate slug from title
    const slug = job.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      + '-' + job.id.slice(-8);

    const savedJob = await prisma.job.create({
      data: {
        id: job.id,
        title: job.title,
        slug,
        company: job.clientName,
        source: job.source,
        jobUrl: job.url,
        matchScore: job.matchScore,
        description: job.description,
        budget: job.budget,
        location: 'Remote',
        experience: 'Not specified',
        status: 'saved',
        postedAt: new Date(job.postedTime),
      }
    });

    return { success: true, job: savedJob };
  } catch (error: any) {
    // Check if it's a unique constraint error (job already saved)
    if (error.code === 'P2002') {
      return { success: false, error: 'Job already saved.' };
    }
    console.error('Save Job Error:', error);
    return { success: false, error: error.message || 'Failed to save job.' };
  }
}

// 10. Get saved jobs
export async function getSavedJobs() {
  try {
    const jobs = await prisma.job.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // Map Prisma Job objects to JobListing format
    const mappedJobs: JobListing[] = jobs.map(job => ({
      id: job.id,
      title: job.title,
      clientName: job.company,
      source: job.source || 'Unknown',
      budget: job.budget || job.salary || 'Not specified',
      postedTime: job.postedAt ? formatRelativeTime(job.postedAt) : 'Unknown',
      postedDate: job.postedAt ? job.postedAt.toISOString() : undefined,
      matchScore: job.matchScore || 0,
      description: job.description || '',
      url: job.jobUrl || undefined,
      isRemote: job.remoteOk,
    }));

    return { success: true, jobs: mappedJobs };
  } catch (error: any) {
    console.error('Get Saved Jobs Error:', error);
    return { success: false, error: error.message || 'Failed to fetch saved jobs.' };
  }
}

// Helper to format relative time
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) > 1 ? 's' : ''} ago`;
  return `${Math.floor(days / 30)} month${Math.floor(days / 30) > 1 ? 's' : ''} ago`;
}

// 11. Remove saved job
export async function removeSavedJob(jobId: string) {
  try {
    await prisma.job.delete({ where: { id: jobId } });
    return { success: true };
  } catch (error: any) {
    console.error('Remove Saved Job Error:', error);
    return { success: false, error: error.message || 'Failed to remove saved job.' };
  }
}
