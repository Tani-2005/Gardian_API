import { useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
import { useQuery } from "@tanstack/react-query";
import type { SystemStatus } from "@shared/schema";

Chart.register(...registerables);

export default function SystemMetricsChart() {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  const { data: systemStatus } = useQuery<SystemStatus>({
    queryKey: ["/api/status"],
    refetchInterval: 5000, // Update every 5 seconds
  });

  useEffect(() => {
    if (!chartRef.current) return;

    const ctx = chartRef.current.getContext("2d");
    if (!ctx) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const metrics = systemStatus?.systemMetrics || { cpu: 0, memory: 0, disk: 0, network: 0 };

    chartInstance.current = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["CPU", "Memory", "Disk", "Network"],
        datasets: [
          {
            label: "Usage %",
            data: [metrics.cpu, metrics.memory, metrics.disk, metrics.network],
            backgroundColor: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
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
        scales: {
          x: {
            ticks: {
              color: "#94a3b8",
            },
            grid: {
              color: "#334155",
            },
          },
          y: {
            ticks: {
              color: "#94a3b8",
            },
            grid: {
              color: "#334155",
            },
            max: 100,
          },
        },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [systemStatus]);

  return <canvas ref={chartRef} className="w-full h-full" />;
}
