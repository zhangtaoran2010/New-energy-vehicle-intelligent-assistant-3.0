import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/src/db';
import { evModels } from '@/src/db/schema';
import { count } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '30');
    const offset = (page - 1) * limit;

    // 获取总数
    const totalCount = await db.select({ count: count() }).from(evModels);
    const total = totalCount[0].count;

    // 获取分页数据
    const models = await db
      .select({
        id: evModels.id,
        brand: evModels.brand,
        model: evModels.model,
        variant: evModels.variant,
        bodyType: evModels.bodyType,
        priceMin: evModels.priceMin,
        priceMax: evModels.priceMax,
        image: evModels.image,
      })
      .from(evModels)
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      data: models,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching EV models:', error);
    return NextResponse.json(
      { error: 'Failed to fetch EV models' },
      { status: 500 }
    );
  }
}