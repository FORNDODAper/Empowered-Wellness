
'use client';

import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Brush } from 'recharts';
import {
  ChartContainer,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { LineChart as LineChartIcon } from 'lucide-react';

type ProgressChartProps = {
  data: any[];
  dataKey: string;
  dataKey2?: string;
  unit: string;
  unit2?: string;
  refLine1?: number;
  refLine2?: number;
  timeRange: {
    value: number;
    unit: 'days' | 'weeks' | 'months' | 'years';
  },
  valueFormatter?: (value: number) => string;
  noDataMessage?: string;
  noDataDescription?: string;
};

export function ProgressChart({ 
  data, 
  dataKey, 
  dataKey2, 
  unit, 
  unit2, 
  refLine1, 
  refLine2, 
  timeRange, 
  valueFormatter, 
  noDataMessage = "No data yet.",
  noDataDescription = "Add your first entry to see your progress chart."
}: ProgressChartProps) {
  const [brushWindow, setBrushWindow] = useState({ startIndex: 0, endIndex: 0 });

  const chartConfig = {
      [dataKey]: {
        label: dataKey.charAt(0).toUpperCase() + dataKey.slice(1),
        color: "hsl(var(--chart-1))",
      },
      ...(dataKey2 && { [dataKey2]: {
        label: dataKey2.charAt(0).toUpperCase() + dataKey2.slice(1),
        color: "hsl(var(--chart-2))",
      }})
    };

    useEffect(() => {
        if (!data || data.length === 0) {
            setBrushWindow({ startIndex: 0, endIndex: 0 });
            return;
        };
        
        const now = new Date();
        let startDate = new Date();

        switch(timeRange.unit) {
            case 'days':
                startDate.setDate(now.getDate() - timeRange.value);
                break;
            case 'weeks':
                startDate.setDate(now.getDate() - timeRange.value * 7);
                break;
            case 'months':
                startDate.setMonth(now.getMonth() - timeRange.value);
                break;
            case 'years':
                startDate.setFullYear(now.getFullYear() - timeRange.value);
                break;
            default:
                startDate.setMonth(now.getMonth() - 1);
        }

        const startIndex = data.findIndex(d => new Date(d.date) >= startDate);
        
        setBrushWindow({
            startIndex: startIndex !== -1 ? startIndex : 0,
            endIndex: data.length > 0 ? data.length - 1 : 0
        });
    }, [data, timeRange]);
  
  const tickFormatter = (value: string, index: number): string => {
    const date = new Date(value);
    
    const visibleData = data.slice(brushWindow.startIndex, brushWindow.endIndex + 1);
    if(visibleData.length === 0) return '';
    
    const firstDate = new Date(visibleData[0].date);
    const lastDate = new Date(visibleData[visibleData.length - 1].date);
    
    const yearDiff = lastDate.getFullYear() - firstDate.getFullYear();

    if (yearDiff > 4) { // More than 4 years, show year only
      const currentYear = date.getFullYear();
      const prevEntry = data[index - 1];
      const prevYear = prevEntry ? new Date(prevEntry.date).getFullYear() : null;
      
      const yearSpan = lastDate.getFullYear() - firstDate.getFullYear();
      const interval = Math.ceil(yearSpan / 4);

      if (index === brushWindow.startIndex || (currentYear % interval === 0 && currentYear !== prevYear)) {
        return currentYear.toString();
      }
      return '';
    } else if (yearDiff >= 2) { // 2 to 4 years, show month and year
      const currentYear = date.getFullYear();
      const prevEntry = data[index - 1];
      const prevYear = prevEntry ? new Date(prevEntry.date).getFullYear() : null;
      if (index === brushWindow.startIndex || currentYear !== prevYear) {
         return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
      }
      return date.toLocaleDateString(undefined, { month: 'short' });
    } else { // Less than 2 years, show month and day
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[300px] text-center">
          <LineChartIcon className="h-12 w-12 text-muted-foreground" />
          <p className="mt-4 font-semibold">{noDataMessage}</p>
          <p className="text-sm text-muted-foreground">{noDataDescription}</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[300px]">
    <ChartContainer config={chartConfig}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.8} />
              <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
            </linearGradient>
            {dataKey2 && (
              <linearGradient id="colorValue2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8} />
                <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
              </linearGradient>
            )}
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis
            dataKey="date"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
             tickFormatter={tickFormatter}
          />
          <YAxis
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            tickLine={{ stroke: 'hsl(var(--muted-foreground))' }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            tickFormatter={(value) => `${value}${unit}`}
          />
          <Tooltip
            cursor={{ fill: 'hsl(var(--accent) / 0.1)' }}
            content={<ChartTooltipContent
              labelFormatter={(label) => new Date(label).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
              formatter={(value, name) => {
                  const numValue = typeof value === 'number' ? value : Number(value);
                  const formattedValue = valueFormatter ? valueFormatter(numValue) : `${value}${name === dataKey2 ? (unit2 || unit) : unit}`;
                  const config = chartConfig[name as keyof typeof chartConfig];
                  return (
                    <div className="flex items-center">
                      <div className="w-2.5 h-2.5 rounded-full mr-2" style={{ backgroundColor: config?.color }} />
                      {formattedValue}
                    </div>
                  )
              }}
            />}
          />
           {refLine1 && <ReferenceLine y={refLine1} stroke="hsl(var(--chart-1))" strokeDasharray="3 3" />}
           {refLine2 && <ReferenceLine y={refLine2} stroke="hsl(var(--chart-2))" strokeDasharray="3 3" />}
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke="hsl(var(--chart-1))"
            fillOpacity={1}
            fill="url(#colorValue)"
            strokeWidth={2}
          />
          {dataKey2 && (
             <Area
             type="monotone"
             dataKey={dataKey2}
             stroke="hsl(var(--chart-2))"
             fillOpacity={1}
             fill="url(#colorValue2)"
             strokeWidth={2}
           />
          )}
          {data.length > 1 && brushWindow.endIndex > brushWindow.startIndex && (
            <Brush
                dataKey="date"
                height={30}
                stroke="hsl(var(--primary))"
                startIndex={brushWindow.startIndex}
                endIndex={brushWindow.endIndex}
                onChange={(window) => setBrushWindow({ startIndex: window.startIndex ?? 0, endIndex: window.endIndex ?? data.length - 1 })}
                tickFormatter={(index) => {
                    const entry = data[index];
                    return entry ? new Date(entry.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric'}) : '';
                }}
                className={cn("recharts-brush")}
                fill="transparent"
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}
