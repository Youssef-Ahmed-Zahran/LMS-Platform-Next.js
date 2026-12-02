import { Suspense } from "react";
import { connection } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import { PaymentSuccessClient } from "./_components/PaymentSuccessClient";

interface PaymentSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

async function verifyAndActivateEnrollment(sessionId: string | undefined) {
  if (!sessionId) return;

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") return;

    const { enrollmentId } = session.metadata ?? {};
    if (!enrollmentId) return;

    await prisma.enrollment.updateMany({
      where: {
        id: enrollmentId,
        status: "PENDING",
      },
      data: {
        status: "ACTIVE",
      },
    });
  } catch (err) {
    console.error("[PaymentSuccess] Failed to verify Stripe session:", err);
  }
}

async function PaymentSuccessContent({
  searchParams,
}: PaymentSuccessPageProps) {
  await connection();
  const { session_id } = await searchParams;
  await verifyAndActivateEnrollment(session_id);

  return <PaymentSuccessClient />;
}

export default function PaymentSuccessPage({
  searchParams,
}: PaymentSuccessPageProps) {
  return (
    <Suspense fallback={<PaymentSuccessClient />}>
      <PaymentSuccessContent searchParams={searchParams} />
    </Suspense>
  );
}
