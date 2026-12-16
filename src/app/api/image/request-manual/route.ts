import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/resend';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { imageUrl, fileName, userId, instructions, tier } = body;

    if (!imageUrl || !fileName || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create image order record
    const order = await prisma.imageOrder.create({
      data: {
        clientId: userId,
        clientEmail: session.user.email,
        tier: 'B-human',
        status: 'pending',
        originalUrl: imageUrl,
        instructions: instructions || null,
      },
    });

    // Notify admin team about new manual order
    try {
      const settings = await prisma.systemSettings.findUnique({
        where: { id: 'global_settings' },
      });

      const adminEmail = settings?.supportEmail || 'admin@codernesthq.online';

      await sendEmail({
        to: adminEmail,
        subject: `New Manual Image Order: ${order.id}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #8b5cf6;">New Manual Retouching Order</h2>
            <p><strong>Order ID:</strong> ${order.id}</p>
            <p><strong>Client:</strong> ${session.user.name || session.user.email}</p>
            <p><strong>Email:</strong> ${session.user.email}</p>
            <p><strong>File:</strong> ${fileName}</p>
            <p><strong>Instructions:</strong> ${instructions || 'None provided'}</p>
            <p><strong>Original Image:</strong> <a href="${imageUrl}" target="_blank">View Image</a></p>
            <hr style="margin: 20px 0;" />
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/image-orders"
               style="background: #8b5cf6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View in Admin Panel
            </a>
          </div>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send admin notification:', emailError);
      // Don't fail the request if email fails
    }

    // Send confirmation to client
    try {
      await sendEmail({
        to: session.user.email!,
        subject: 'Order Confirmed — Manual Retouching in Progress',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #111827; color: #f8fafc; border-radius: 12px;">
            <h2 style="color: #8b5cf6;">Order Received — Expert Editor Assigned</h2>
            <p>Hi ${session.user.name || 'there'},</p>
            <p>Your manual retouching order <strong>${order.id}</strong> has been received and assigned to our expert editing team.</p>
            <div style="background: #1f2937; padding: 16px; border-radius: 8px; margin: 16px 0; border-left: 4px solid #8b5cf6;">
              <p style="margin: 0;"><strong>File:</strong> ${fileName}</p>
              <p style="margin: 8px 0 0;"><strong>Instructions:</strong> ${instructions || 'None provided'}</p>
              <p style="margin: 8px 0 0;"><strong>Estimated Delivery:</strong> Within 24 hours</p>
            </div>
            <p>Our professional retouchers will review your instructions and deliver pixel-perfect results. You'll receive a notification when your image is ready for download.</p>
            <p style="margin-top: 24px;">Best regards,<br/><strong>The CoderNestHQ Image Studio Team</strong></p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send client confirmation:', emailError);
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      message: 'Order submitted to our expert editing team. You will receive the result within 24 hours.',
    });
  } catch (error: unknown) {
    console.error('Manual Request Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unknown error occurred' },
      { status: 500 }
    );
  }
}