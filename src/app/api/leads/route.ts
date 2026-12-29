import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { triggerOnboardingWorkflow } from '@/lib/workflow';
import { checkRateLimit, getClientIp } from '@/lib/ratelimit';
import { triggerN8nLeadWebhook } from '@/lib/services/n8n.service';
import { NextRequest } from 'next/server';

export async function POST(request: Request) {
  // Check rate limiting
  const req = request as NextRequest;
  const rateLimitResult = await checkRateLimit(req);

  if (!rateLimitResult.success) {
    return NextResponse.json(
      {
        error: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((rateLimitResult.reset - Date.now()) / 1000)
      },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimitResult.reset - Date.now()) / 1000).toString(),
          'X-RateLimit-Limit': rateLimitResult.limit.toString(),
          'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
          'X-RateLimit-Reset': rateLimitResult.reset.toString(),
        }
      }
    );
  }

  try {
    // 1. Verify API Key
    const authHeader = request.headers.get('authorization');
    const expectedKey = process.env.LEADS_API_KEY;

    if (!expectedKey) {
      console.error('LEADS_API_KEY is not configured on the server.');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    if (!authHeader || authHeader !== `Bearer ${expectedKey}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse Body
    const body = await request.json();
    const { name, email, serviceRequested, message, source, company, budget } = body;

    // 3. Validation
    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format.' }, { status: 400 });
    }

    // Name length validation
    if (name.length > 100) {
      return NextResponse.json({ error: 'Name is too long.' }, { status: 400 });
    }

    // Message length validation
    if (message && message.length > 5000) {
      return NextResponse.json({ error: 'Message is too long.' }, { status: 400 });
    }

    // 4. Insert Lead
    const newLead = await prisma.lead.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        company: company?.trim() || null,
        message: message?.trim() || null,
        budget: budget?.trim() || null,
        serviceRequested: serviceRequested?.trim() || null,
        source: source?.trim() || 'Main B2B Agency',
      },
    });

    // Trigger durable onboarding workflow via Upstash Workflow
    await triggerOnboardingWorkflow({
      leadId: newLead.id,
      email: newLead.email,
      name: newLead.name,
      company: newLead.company,
      serviceRequested: newLead.serviceRequested,
      source: newLead.source,
      budget: newLead.budget,
    }).catch((err) => console.error('[Leads API] Failed to trigger onboarding workflow:', err));

    // Trigger n8n webhook for lead automation
    try {
      await triggerN8nLeadWebhook({
        id: newLead.id,
        name: newLead.name,
        email: newLead.email,
        company: newLead.company,
        serviceRequested: newLead.serviceRequested,
        message: newLead.message,
        budget: newLead.budget,
        source: newLead.source,
        createdAt: new Date().toISOString(),
      }).catch((err) => console.error('[Leads API] Failed to trigger n8n lead webhook:', err));
    } catch (err) {
      console.error('[Leads API] n8n webhook trigger error:', err);
    }

    return NextResponse.json({ success: true, data: newLead }, { status: 201 });
  } catch (error: unknown) {
    console.error('Leads API Error:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error instanceof Error ? error.message : "An unknown error occurred" },
      { status: 500 }
    );
  }
}