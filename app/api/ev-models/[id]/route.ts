import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/src/db';
import { evModels } from '@/src/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const model = await db
      .select()
      .from(evModels)
      .where(eq(evModels.id, id))
      .limit(1);

    if (model.length === 0) {
      return NextResponse.json(
        { error: 'EV model not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(model[0]);
  } catch (error) {
    console.error('Error fetching EV model:', error);
    return NextResponse.json(
      { error: 'Failed to fetch EV model' },
      { status: 500 }
    );
  }
}