"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { useIsMobile } from "@/hooks/use-mobile";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { EnrollmentStat } from "@/app/data/admin/admin-get-enrollment-stats";

export const description = "An interactive enrollment area chart";

const chartConfig = {
  enrollments: {
    label: "Enrollments",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type TimeRange = "90d" | "30d" | "7d";

interface ChartAreaInteractiveProps {
  data: EnrollmentStat[];
}

function buildRangeSeries(
  data: EnrollmentStat[],
  range: TimeRange,
): EnrollmentStat[] {
  const daysMap: Record<TimeRange, number> = { "90d": 90, "30d": 30, "7d": 7 };
  const days = daysMap[range];

  const byDate = new Map(data.map((item) => [item.date, item.enrollments]));

  // Build a continuous daily series in UTC so sparse days (e.g. a single day
  // with 2 enrollments) still render a full area curve instead of an isolated dot.
  const today = new Date();
  const endUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );

  const series: EnrollmentStat[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(endUtc - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    series.push({
      date: key,
      enrollments: byDate.get(key) ?? 0,
    });
  }

  return series;
}

function formatUtcDate(
  value: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", {
    ...options,
    timeZone: "UTC",
  });
}

function totalFor(data: EnrollmentStat[]): number {
  return data.reduce((sum, item) => sum + item.enrollments, 0);
}

export function ChartAreaInteractive({ data }: ChartAreaInteractiveProps) {
  const isMobile = useIsMobile();
  // Track only the user's explicit selection (null = no choice yet).
  // The active timeRange is derived during render — no effect needed.
  const [selectedTimeRange, setSelectedTimeRange] =
    React.useState<TimeRange | null>(null);

  const timeRange: TimeRange = selectedTimeRange ?? (isMobile ? "7d" : "30d");

  const filteredData = React.useMemo(
    () => buildRangeSeries(data, timeRange),
    [data, timeRange],
  );
  const total = React.useMemo(() => totalFor(filteredData), [filteredData]);

  const rangeLabel: Record<TimeRange, string> = {
    "7d": "last 7 days",
    "30d": "last 30 days",
    "90d": "last 90 days",
  };

  return (
    <Card className="@container/card">
      <CardHeader className="flex flex-col gap-2 border-b py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Total Enrollments</CardTitle>
          <CardDescription className="mt-1">
            <span className="hidden @[540px]/card:block">
              {total.toLocaleString()} enrollments in the{" "}
              {rangeLabel[timeRange]}
            </span>
            <span className="@[540px]/card:hidden">
              {total.toLocaleString()} — {rangeLabel[timeRange]}
            </span>
          </CardDescription>
        </div>

        {/* Desktop toggle */}
        <ToggleGroup
          value={[timeRange]}
          onValueChange={(values: string[]) => {
            const next = values[values.length - 1] as TimeRange | undefined;
            if (next) setSelectedTimeRange(next);
          }}
          className="hidden @[540px]/card:flex"
        >
          <ToggleGroupItem value="90d" className="text-xs">
            90d
          </ToggleGroupItem>
          <ToggleGroupItem value="30d" className="text-xs">
            30d
          </ToggleGroupItem>
          <ToggleGroupItem value="7d" className="text-xs">
            7d
          </ToggleGroupItem>
        </ToggleGroup>

        {/* Mobile select */}
        <Select
          value={timeRange}
          onValueChange={(v) => setSelectedTimeRange(v as TimeRange)}
        >
          <SelectTrigger
            className="w-36 @[540px]/card:hidden"
            aria-label="Select time range"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="90d">Last 90 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {total === 0 ? (
          <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
            No enrollment data for this period.
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <AreaChart
              data={filteredData}
              margin={{ left: 12, right: 12, top: 8, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="fillEnrollments"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--chart-1)"
                    stopOpacity={0.02}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                vertical={false}
                strokeDasharray="3 3"
                className="stroke-border"
              />

              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={timeRange === "7d" ? 0 : 24}
                tickFormatter={(value: string) =>
                  formatUtcDate(value, { month: "short", day: "numeric" })
                }
              />

              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={32}
                allowDecimals={false}
                domain={[0, (dataMax: number) => Math.max(dataMax, 4)]}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
                }
              />

              <ChartTooltip
                cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) =>
                      formatUtcDate(value as string, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })
                    }
                    indicator="dot"
                  />
                }
              />

              <Area
                type="monotone"
                dataKey="enrollments"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="url(#fillEnrollments)"
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (cx == null || cy == null) return null;
                  if (payload?.enrollments > 0) {
                    return (
                      <circle
                        key={payload.date}
                        cx={cx}
                        cy={cy}
                        r={4}
                        fill="var(--chart-1)"
                        stroke="var(--background)"
                        strokeWidth={2}
                      />
                    );
                  }
                  if (timeRange === "7d") {
                    return (
                      <circle
                        key={payload.date}
                        cx={cx}
                        cy={cy}
                        r={2}
                        fill="var(--chart-1)"
                        fillOpacity={0.35}
                      />
                    );
                  }
                  return null;
                }}
                activeDot={{
                  r: 5,
                  fill: "var(--chart-1)",
                  stroke: "var(--background)",
                  strokeWidth: 2,
                }}
              />

              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
