'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Car, Zap, Battery, Star, Heart } from 'lucide-react';

interface EvModelDetail {
  id: string;
  brand: string;
  model: string;
  variant?: string;
  bodyType: string;
  releaseDate?: string;
  priceMin?: string;
  priceMax?: string;
  marketPosition?: string;
  powerType: string;
  rangeKm?: number;
  batteryCapacityKwh?: string;
  autonomousLevel?: string;
  driverAssistFeatures?: string[];
  source?: string;
  createdAt: string;
  updatedAt: string;
  image?: string;
}

export default function EvDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<EvModelDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/ev-models/${params.id}`);
        if (!response.ok) throw new Error('Failed to fetch data');
        const result = await response.json();
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchData();
    }
  }, [params.id]);

  const formatPrice = (min?: string, max?: string) => {
    if (!min && !max) return '价格待定';
    if (min && max) {
      const minNum = parseFloat(min) / 10000;
      const maxNum = parseFloat(max) / 10000;
      return `¥${minNum.toFixed(2)}万 - ¥${maxNum.toFixed(2)}万`;
    }
    if (min) return `¥${(parseFloat(min) / 10000).toFixed(2)}万起`;
    if (max) return `¥${(parseFloat(max) / 10000).toFixed(2)}万内`;
    return '价格待定';
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '暂无';
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
          <p className="text-white mt-4">加载中...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">加载失败: {error}</p>
          <Button onClick={() => router.back()} className="bg-green-600 hover:bg-green-700">
            返回
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-900/10 via-black to-blue-900/10" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="container mx-auto px-4 py-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-white hover:bg-gray-800 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            返回列表
          </Button>
        </div>

        {/* Hero Section */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left - Image */}
            <div className="space-y-6">
              <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden relative">
                {data.image ? (
                  <img
                    src={data.image}
                    alt={`${data.brand} ${data.model}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Car className="w-24 h-24 text-gray-600" />
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <Button size="sm" variant="ghost" className="bg-black/50 hover:bg-black/70">
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Right - Details */}
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-green-500/30 bg-green-500/10 text-green-300 text-sm mb-4">
                  <Zap className="w-4 h-4" />
                  {data.powerType}
                </div>
                <h1 className="text-4xl lg:text-5xl font-bold mb-2">
                  {data.brand}{' '}
                  <span className="bg-gradient-to-r from-green-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
                    {data.model}
                  </span>
                </h1>
                {data.variant && (
                  <p className="text-xl text-gray-300 mb-4">{data.variant}</p>
                )}
                <div className="text-2xl font-bold text-green-400 mb-6">
                  {formatPrice(data.priceMin, data.priceMax)}
                </div>
              </div>

              {/* Key Specs */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-gray-900/50 border-gray-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Battery className="w-5 h-5 text-green-400" />
                    <span className="text-sm text-gray-400">续航里程</span>
                  </div>
                  <div className="text-xl font-semibold text-white">
                    {data.rangeKm ? `${data.rangeKm}km` : '暂无数据'}
                  </div>
                </Card>

                <Card className="bg-gray-900/50 border-gray-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-gray-400">电池容量</span>
                  </div>
                  <div className="text-xl font-semibold text-white">
                    {data.batteryCapacityKwh ? `${data.batteryCapacityKwh}kWh` : '暂无数据'}
                  </div>
                </Card>

                <Card className="bg-gray-900/50 border-gray-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Car className="w-5 h-5 text-purple-400" />
                    <span className="text-sm text-gray-400">车身类型</span>
                  </div>
                  <div className="text-xl font-semibold text-white">{data.bodyType}</div>
                </Card>

                <Card className="bg-gray-900/50 border-gray-800 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm text-gray-400">自动驾驶</span>
                  </div>
                  <div className="text-xl font-semibold text-white">
                    {data.autonomousLevel || '暂无数据'}
                  </div>
                </Card>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <Button className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 flex-1">
                  联系经销商
                </Button>
                <Button variant="outline" className="border-gray-600 text-white hover:bg-gray-800 bg-gray-900">
                  预约试驾
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Specs */}
        <div className="container mx-auto px-4 py-16">
          <h2 className="text-3xl font-bold mb-8 text-center">详细参数</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Basic Info */}
            <Card className="bg-gray-900/50 border-gray-800 p-6">
              <h3 className="text-xl font-semibold mb-4 text-green-400">基本信息</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">品牌</span>
                  <span className="text-white">{data.brand}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">车型</span>
                  <span className="text-white">{data.model}</span>
                </div>
                {data.variant && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">版本</span>
                    <span className="text-white">{data.variant}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-400">车身类型</span>
                  <span className="text-white">{data.bodyType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">发布日期</span>
                  <span className="text-white">{formatDate(data.releaseDate)}</span>
                </div>
                {data.marketPosition && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">市场定位</span>
                    <span className="text-white">{data.marketPosition}</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Performance */}
            <Card className="bg-gray-900/50 border-gray-800 p-6">
              <h3 className="text-xl font-semibold mb-4 text-blue-400">性能参数</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">动力类型</span>
                  <span className="text-white">{data.powerType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">续航里程</span>
                  <span className="text-white">{data.rangeKm ? `${data.rangeKm}km` : '暂无数据'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">电池容量</span>
                  <span className="text-white">{data.batteryCapacityKwh ? `${data.batteryCapacityKwh}kWh` : '暂无数据'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">自动驾驶等级</span>
                  <span className="text-white">{data.autonomousLevel || '暂无数据'}</span>
                </div>
              </div>
            </Card>

            {/* Driver Assist Features */}
            {data.driverAssistFeatures && Array.isArray(data.driverAssistFeatures) && data.driverAssistFeatures.length > 0 && (
              <Card className="bg-gray-900/50 border-gray-800 p-6 md:col-span-2">
                <h3 className="text-xl font-semibold mb-4 text-purple-400">辅助驾驶功能</h3>
                <div className="flex flex-wrap gap-2">
                  {data.driverAssistFeatures.map((feature: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-purple-500/20 text-purple-300 text-sm rounded-full border border-purple-500/30"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}