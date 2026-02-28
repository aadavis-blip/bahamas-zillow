import { NextRequest, NextResponse } from 'next/server';
import { sampleProperties } from '@/data/properties';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const property = sampleProperties.find((p) => p.id === params.id);

  if (!property) {
    return NextResponse.json({ error: 'Property not found' }, { status: 404 });
  }

  return NextResponse.json({ property });
}
