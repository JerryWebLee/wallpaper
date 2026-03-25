import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";

export type RetirementGaugeProps = {
  /**
   * 0~100
   */
  percent: number;
  /**
   * 展示用文本（例如：60 周岁退休）
   */
  subtitle?: string;
};

function clampPercent(v: number) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}

/**
 * 人生进度（趣味环形进度）
 * - 使用 echarts gauge 实现连续动画
 */
export default function RetirementGauge(props: RetirementGaugeProps) {
  const percent = clampPercent(props.percent);

  const option = useMemo(() => {
    const p = percent / 100;
    const display = Math.round(percent);

    return {
      backgroundColor: "transparent",
      animationDuration: 1200,
      animationEasing: "cubicOut",
      series: [
        {
          type: "gauge",
          min: 0,
          max: 100,
          startAngle: 200,
          endAngle: -20,
          progress: {
            show: true,
            overlap: false,
            roundCap: true,
            clip: false
          },
          axisLine: {
            lineStyle: {
              width: 18,
              color: [
                [Math.max(0.001, p), "#1677ff"],
                [1, "rgba(22, 119, 255, 0.10)"]
              ]
            }
          },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          pointer: { show: false },
          detail: {
            valueAnimation: true,
            formatter: `{value}%`,
            color: "#0b1220",
            fontSize: 28,
            fontWeight: 800,
            offsetCenter: [0, "35%"]
          },
          title: {
            show: Boolean(props.subtitle),
            offsetCenter: [0, "65%"],
            color: "rgba(11, 18, 32, 0.70)",
            fontSize: 12,
            fontWeight: 600,
            text: props.subtitle ?? ""
          },
          data: [
            {
              value: display
            }
          ]
        }
      ]
    };
  }, [percent, props.subtitle]);

  return (
    <div style={{ width: 360, height: 220, display: "grid", placeItems: "center" }}>
      <ReactECharts option={option} style={{ width: "100%", height: "100%" }} />
    </div>
  );
}
