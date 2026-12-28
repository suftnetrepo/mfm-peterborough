import axios from 'axios';
import { NextResponse } from 'next/server';
import { api } from '@/lib/api-client';

const GENERIC = 'We could not start the payment. You have not been charged. Please try again.';
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Opens Stripe's payment page for a gift. The church key is added here, on the server. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  // Without an id, sending the same gift again would open a second payment.
  if (typeof body?.request_id !== 'string' || !/^[\w-]{16,64}$/.test(body.request_id)) return fail(GENERIC, 400);

  const { amount, fund, first_name, last_name, email, request_id } = body;
  try {
    const { data } = await api.post(
      '/giving/checkout',
      // Jerur knows our address; it only needs telling that this is the website.
      { amount, fund, first_name, last_name, email, request_id, started_from: 'website' },
      // Jerur can wait on an earlier try of the same gift, and on Stripe.
      { timeout: 30_000 }
    );
    const url = data?.data?.url;
    if (typeof url !== 'string' || !url.startsWith('https://checkout.stripe.com/')) return fail(GENERIC, 502);
    return NextResponse.json({ url });
  } catch (error) {
    const response = axios.isAxiosError(error) ? error.response : undefined;
    // These say what is wrong with the gift. Anything else is ours to sort out.
    if (response && [400, 403, 409].includes(response.status) && typeof response.data?.error === 'string') {
      return fail(response.data.error, response.status);
    }
    return fail(GENERIC, 502);
  }
}
