"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { CHART_COLORS, useAdminTheme } from "./AdminTheme";
import { ChartSkeleton, formatNumber } from "./ui";

// ApexCharts needs the DOM, so it is only loaded in the browser.
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
  loading: () => <ChartSkeleton />,
});

/** Options shared by every chart (same look as the kwd-dashboard template). */
function useBaseOptions() {
  const { dark } = useAdminTheme();
  return useMemo(
    () => ({
      theme: { mode: dark ? "dark" : "light" },
      colors: CHART_COLORS,
      chart: {
        background: "transparent",
        fontFamily: "inherit",
        toolbar: { show: false },
        parentHeightOffset: 0,
        animations: { speed: 400 },
      },
      grid: {
        show: true,
        borderColor: dark ? "rgba(255,255,255,0.08)" : "#EEF1F5",
        strokeDashArray: 3,
      },
      dataLabels: { enabled: false },
      legend: { position: "top", horizontalAlign: "right", fontSize: "12px", markers: { radius: 12 } },
      tooltip: { theme: dark ? "dark" : "light" },
      noData: { text: "No data yet", style: { color: dark ? "#94A3B8" : "#94A3B8" } },
    }),
    [dark]
  );
}

const merge = (base, extra) => ({
  ...base,
  ...extra,
  chart: { ...base.chart, ...extra.chart },
  grid: { ...base.grid, ...extra.grid },
});

/** Grouped columns, e.g. users vs sessions per day (kwd "bar chart"). */
export function BarTrendChart({ categories, series, height = 288 }) {
  const base = useBaseOptions();
  const options = merge(base, {
    chart: { type: "bar" },
    plotOptions: { bar: { columnWidth: categories.length > 31 ? "75%" : "55%", borderRadius: 2 } },
    fill: { opacity: 1 },
    xaxis: {
      categories,
      tickAmount: Math.min(categories.length, 10),
      labels: { rotate: 0, hideOverlappingLabels: true },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: (v) => formatNumber(Math.round(v)) }, forceNiceScale: true },
    grid: { show: true, xaxis: { lines: { show: false } } },
    responsive: [{ breakpoint: 640, options: { xaxis: { tickAmount: 4 } } }],
  });
  return <ReactApexChart type="bar" series={series} options={options} height={height} width="100%" />;
}

/** Smooth area lines (kwd "line chart"). */
export function AreaTrendChart({ categories, series, height = 288, colors }) {
  const base = useBaseOptions();
  const options = merge(base, {
    colors: colors || base.colors,
    chart: { type: "area" },
    stroke: { curve: "smooth", width: 2 },
    fill: { type: "gradient", gradient: { opacityFrom: 0.35, opacityTo: 0.02, shadeIntensity: 1 } },
    xaxis: {
      categories,
      tickAmount: Math.min(categories.length, 10),
      labels: { rotate: 0, hideOverlappingLabels: true },
      axisBorder: { show: false },
      axisTicks: { show: false },
      tooltip: { enabled: false },
    },
    yaxis: { labels: { formatter: (v) => formatNumber(Math.round(v)) }, forceNiceScale: true },
    grid: { show: true, xaxis: { lines: { show: false } } },
    responsive: [{ breakpoint: 640, options: { xaxis: { tickAmount: 4 } } }],
  });
  return <ReactApexChart type="area" series={series} options={options} height={height} width="100%" />;
}

/** Doughnut with a total in the middle (kwd "doughnut chart"). */
export function DonutChart({ labels, series, totalLabel = "Total", height = 288 }) {
  const base = useBaseOptions();
  const options = merge(base, {
    chart: { type: "donut" },
    labels,
    stroke: { width: 0 },
    legend: { position: "bottom", horizontalAlign: "center", fontSize: "12px" },
    plotOptions: {
      pie: {
        donut: {
          size: "68%",
          labels: {
            show: true,
            name: { offsetY: 16 },
            value: { offsetY: -16, formatter: (v) => formatNumber(parseInt(v, 10)) },
            total: {
              show: true,
              label: totalLabel,
              formatter: (w) => formatNumber(w.globals.seriesTotals.reduce((a, b) => a + b, 0)),
            },
          },
        },
      },
    },
  });
  return <ReactApexChart type="donut" series={series} options={options} height={height} width="100%" />;
}

/** Tiny column chart without axes, used for "active users right now". */
export function SparkBars({ data, labels, height = 150 }) {
  const base = useBaseOptions();
  const options = merge(base, {
    chart: { type: "bar", sparkline: { enabled: true }, animations: { enabled: false } },
    plotOptions: { bar: { columnWidth: "60%", borderRadius: 1 } },
    labels,
    fill: { opacity: 1 },
    tooltip: {
      theme: base.tooltip.theme,
      x: { show: true },
      y: { title: { formatter: () => "Users" } },
    },
  });
  return (
    <ReactApexChart
      type="bar"
      series={[{ name: "Users", data }]}
      options={options}
      height={height}
      width="100%"
    />
  );
}

/** Horizontal ranking bars, e.g. top articles by views. */
export function HBarChart({ categories, data, name, color, height }) {
  const base = useBaseOptions();
  const computedHeight = height || Math.max(180, categories.length * 44 + 24);
  const options = merge(base, {
    colors: [color || CHART_COLORS[0]],
    chart: { type: "bar" },
    plotOptions: { bar: { horizontal: true, barHeight: "58%", borderRadius: 3 } },
    dataLabels: {
      enabled: true,
      textAnchor: "start",
      offsetX: 6,
      style: { fontSize: "11px", fontWeight: 600 },
      formatter: (v) => formatNumber(v),
    },
    xaxis: {
      categories,
      labels: { show: false },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { maxWidth: 220, style: { fontSize: "12px" } } },
    responsive: [
      {
        breakpoint: 640,
        options: {
          yaxis: { labels: { maxWidth: 96, style: { fontSize: "11px" } } },
          grid: { padding: { right: 32 } },
        },
      },
    ],
    legend: { show: false },
    grid: { show: false, padding: { right: 24 } },
    tooltip: { theme: base.tooltip.theme, y: { title: { formatter: () => name } } },
  });
  return (
    <ReactApexChart
      type="bar"
      series={[{ name, data }]}
      options={options}
      height={computedHeight}
      width="100%"
    />
  );
}
