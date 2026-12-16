import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/resend";
import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { checkRateLimit } from "@/lib/ratelimit";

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
    const { name, email, message } = await req.json();

    // Validation
    if (!name || !email) {
      return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    // Name length validation
    if (name.length > 100) {
      return NextResponse.json({ error: "Name is too long" }, { status: 400 });
    }

    // Message length validation
    if (message && message.length > 5000) {
      return NextResponse.json({ error: "Message is too long" }, { status: 400 });
    }

    // 1. Save to database
    await prisma.lead.create({
      data: { name: name.trim(), email: email.toLowerCase().trim(), message: message?.trim(), status: "new" }
    });

    // 2. Send auto-email to client
    await sendEmail({
      to: email,
      subject: "Thanks for reaching out to CoderNestHQ!",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #3b82f6;">Hi ${name},</h2>
          <p>Thanks for contacting CoderNestHQ! We've received your message and our team is already reviewing it.</p>
          <p>We'll get back to you within 24 hours to discuss how we can help with your project.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
          <p style="font-size: 12px; color: #666;">This is an automated confirmation. No need to reply to this email.</p>
        </div>
      `,
    });

    // 3. Notify admin
    const adminEmail = process.env.ADMIN_EMAIL || "contact@codernesthq.online";
    await sendEmail({
      to: adminEmail,
      subject: `New Lead: ${name}`,
      html: `
        <div style="font-family: sans-serif;">
          <h2>New Lead Captured</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong> ${message}</p>
          <br />
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin" style="background: #3b82f6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View in Admin Panel</a>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "An unknown error occurred" }, { status: 500 });
  }
}
