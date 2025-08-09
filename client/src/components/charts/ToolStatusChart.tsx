import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
import type { SecurityTool } from "@shared/schema";

Chart.register(...registerables);

interface ToolStatusChartProps {
  tools?: Record<string, SecurityTool>;
}

export default function ToolStatusChart({ tools }: ToolStatusChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current || !tools) return;

    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    // Calculate status counts
    const statusCounts = Object.values(tools).reduce((acc, tool) => {
      acc[tool.status] = (acc[tool.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const labels = Object.keys(statusCounts);
    const data = Object.values(statusCounts);
    const colors = labels.map(status => {
      switch (status) {
        case "ACTIVE": return "#10b981";
        case "STOPPED": return "#6b7280";
        case "WARNING": return "#f59e0b";
        case "ERROR": return "#ef4444";
        default: return "#6b7280";
      }
    });

    chartInstance.current = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors,
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: "#f8fafc",
            },
          },
        },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [tools]);

  return <canvas ref={chartRef} className="w-full h-full" />;
}
