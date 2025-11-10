'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Car, Zap } from 'lucide-react';
import Link from 'next/link';

interface EvModel {
  id: string;
  brand: string;
  model: string;
  variant?: string;
  bodyType: string;
  priceMin?: string;
  priceMax?: string;
  image?: string;
}

interface EvListResponse {
  data: EvModel[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function EvList() {
  const [data, setData] = useState<EvListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchData = async (page: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ev-models?page=${page}&limit=28`);
      if (!response.ok) throw new Error('Failed to fetch data');
      const result = await response.json();
      setData(result);
      setTimeout(() => {
        const element = document.querySelector('#perfect-car-section');
        if (element) {
          element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 10);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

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

  if (loading) {
    return (
      <div className="bg-black py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
            <p className="text-white mt-4">加载中...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-black py-20">
        <div className="container mx-auto px-4">
          <div className="text-center text-red-500">
            <p>加载失败: {error}</p>
            <Button 
              onClick={() => fetchData(currentPage)} 
              className="mt-4 bg-green-600 hover:bg-green-700"
            >
              重试
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!data || data.data.length === 0) {
    return (
      <div className="bg-black py-20">
        <div className="container mx-auto px-4">
          <div className="text-center text-white">
            <Car className="mx-auto w-16 h-16 text-gray-600 mb-4" />
            <p>暂无数据</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div id="perfect-car-section" className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-green-500/30 bg-green-500/10 text-green-300 text-sm mb-6">
            <Zap className="w-4 h-4" />
            精选电动车型
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            发现您的
            <span className="bg-gradient-to-r from-green-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
              {' '}完美座驾
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            浏览我们精选的新能源汽车，找到最适合您的车型
          </p>
        </div>

        {/* Car Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {data.data.map((car) => (
            <Link key={car.id} href={`/ev/${car.id}`}>
              <Card className="group bg-gray-900/50 border-gray-800 hover:border-green-500/50 transition-all duration-300 overflow-hidden cursor-pointer hover:scale-105">
                <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 relative overflow-hidden">
                  {car.image ? (
                    <img
                      src={car.image}
                      alt={`${car.brand} ${car.model}`}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <Car className="w-16 h-16 text-gray-600" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                
                <div className="p-4">
                  <div className="mb-2">
                    <h3 className="text-lg font-semibold text-white group-hover:text-green-400 transition-colors">
                      {car.brand} {car.model}
                    </h3>
                    {car.variant && (
                      <p className="text-sm text-gray-400">{car.variant}</p>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
                      {car.bodyType}
                    </span>
                  </div>
                  
                  <div className="text-green-400 font-semibold">
                    {formatPrice(car.priceMin, car.priceMax)}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="border-gray-600 text-white hover:bg-gray-800 bg-gray-900"
            >
              <ChevronLeft className="w-4 h-4" />
              上一页
            </Button>
            
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, data.pagination.totalPages) }, (_, i) => {
                let page;
                if (data.pagination.totalPages <= 5) {
                  page = i + 1;
                } else if (currentPage <= 3) {
                  page = i + 1;
                } else if (currentPage >= data.pagination.totalPages - 2) {
                  page = data.pagination.totalPages - 4 + i;
                } else {
                  page = currentPage - 2 + i;
                }
                
                return (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className={
                      currentPage === page
                        ? "bg-green-600 hover:bg-green-700 text-white border-green-600"
                        : "border-gray-600 text-white hover:bg-gray-800 bg-gray-900"
                    }
                  >
                    {page}
                  </Button>
                );
              })}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(Math.min(data.pagination.totalPages, currentPage + 1))}
              disabled={currentPage === data.pagination.totalPages}
              className="border-gray-600 text-white hover:bg-gray-800 bg-gray-900"
            >
              下一页
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}