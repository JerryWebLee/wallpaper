import React, { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import { ConfigProvider, Layout, Space, Typography, Card, DatePicker, Row, Col, Tag } from "antd";
import dayjs, { Dayjs } from "dayjs";
import "antd/dist/reset.css";
import "./styles.less";
import { FlipCountUnit } from "./components/flip";

const { Header, Content } = Layout;
const RETIREMENT_AGE = 60;

/**
 * 将「当前时刻」到「退休时刻」之间的剩余时间，
 * 拆成 年 / 月 / 日 / 时 / 分 / 秒（按日历逐级推进，避免简单除法失真）。
 */
function breakdownRemaining(from: Dayjs, to: Dayjs) {
  if (!to.isAfter(from)) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0
    };
  }

  let cur = from.clone();
  let years = 0;
  /** 逐级推进：下一单位时刻若仍不晚于终点，则累加 */
  while (!cur.add(1, "year").isAfter(to)) {
    years += 1;
    cur = cur.add(1, "year");
  }
  let months = 0;
  while (!cur.add(1, "month").isAfter(to)) {
    months += 1;
    cur = cur.add(1, "month");
  }
  let days = 0;
  while (!cur.add(1, "day").isAfter(to)) {
    days += 1;
    cur = cur.add(1, "day");
  }
  let hours = 0;
  while (!cur.add(1, "hour").isAfter(to)) {
    hours += 1;
    cur = cur.add(1, "hour");
  }
  let minutes = 0;
  while (!cur.add(1, "minute").isAfter(to)) {
    minutes += 1;
    cur = cur.add(1, "minute");
  }
  const seconds = to.diff(cur, "second");

  return { years, months, days, hours, minutes, seconds };
}

function pad2(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function App() {
  /** 每秒刷新，驱动倒计时与翻牌动画 */
  const [now, setNow] = useState(dayjs());
  const [birthday, setBirthday] = useState<Dayjs | null>(dayjs("1995-06-15 08:00:00"));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(dayjs());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /** 满 60 周岁同一时刻退休 */
  const retirementDate = useMemo(() => {
    if (!birthday) return null;
    return birthday.add(RETIREMENT_AGE, "year");
  }, [birthday]);

  const remainingSeconds = useMemo(() => {
    if (!retirementDate) return 0;
    return retirementDate.diff(now, "second");
  }, [retirementDate, now]);

  const remain = useMemo(
    () => (retirementDate ? breakdownRemaining(now, retirementDate) : null),
    [retirementDate, now]
  );

  const isRetired = remainingSeconds <= 0;

  return (
    <Layout className="app-shell">
      <div className="floating-orb orb-1" />
      <div className="floating-orb orb-2" />
      <div className="floating-orb orb-3" />
      <Header
        style={{
          background: "rgba(255,255,255,0.06)",
          borderBottom: "1px solid rgba(255,255,255,0.15)"
        }}
      >
        <Typography.Title style={{ margin: 0, color: "#fff" }} level={4}>
          退休倒计时（桌面版）
        </Typography.Title>
      </Header>
      <Content className="main-content">
        <Card className="main-card">
          <Space orientation="vertical" size={24} style={{ width: "100%" }}>
            <Space align="center" wrap>
              <Typography.Title level={4} style={{ margin: 0 }}>
                选择出生年月日时分
              </Typography.Title>
              <Tag color={isRetired ? "success" : "processing"}>
                {isRetired ? "已到/已过退休时间" : "未到退休时间"}
              </Tag>
            </Space>

            <Row gutter={[16, 16]}>
              <Col span={24}>
                <DatePicker
                  showTime
                  style={{ width: "100%", maxWidth: 420 }}
                  value={birthday}
                  onChange={setBirthday}
                  placeholder="请选择出生日期与时间"
                  allowClear
                  format="YYYY-MM-DD HH:mm:ss"
                />
              </Col>
              <Col span={24}>
                <Card className="stat-card retirement-highlight">
                  <Typography.Text type="secondary">
                    退休时间（满 {RETIREMENT_AGE} 周岁）
                  </Typography.Text>
                  <Typography.Title level={3} style={{ margin: "8px 0 0" }}>
                    {retirementDate
                      ? retirementDate.format("YYYY-MM-DD HH:mm:ss")
                      : "请先选择出生时间"}
                  </Typography.Title>
                </Card>
              </Col>
            </Row>

            <Card className="countdown-card">
              <Typography.Title level={5} style={{ marginTop: 0 }}>
                距离退休还有
              </Typography.Title>
              {retirementDate && remain && !isRetired ? (
                <>
                  <div className="flip-row" aria-live="polite">
                    <FlipCountUnit
                      label="年"
                      display={String(remain.years)}
                      minDigits={1}
                      tone="year"
                    />
                    <FlipCountUnit
                      label="月"
                      display={String(remain.months)}
                      minDigits={2}
                      tone="month"
                    />
                    <FlipCountUnit
                      label="日"
                      display={String(remain.days)}
                      minDigits={2}
                      tone="day"
                    />
                    <FlipCountUnit
                      label="时"
                      display={pad2(remain.hours)}
                      minDigits={2}
                      tone="hour"
                    />
                    <FlipCountUnit
                      label="分"
                      display={pad2(remain.minutes)}
                      minDigits={2}
                      tone="minute"
                    />
                    <FlipCountUnit
                      label="秒"
                      display={pad2(remain.seconds)}
                      minDigits={2}
                      tone="second"
                    />
                  </div>
                  <Typography.Paragraph type="secondary" style={{ marginBottom: 0, marginTop: 16 }}>
                    {remain.years} 年 {remain.months} 月 {remain.days} 日 {remain.hours} 时{" "}
                    {remain.minutes} 分 {remain.seconds} 秒
                  </Typography.Paragraph>
                </>
              ) : retirementDate && isRetired ? (
                <Typography.Text>已到或已超过退休时间。</Typography.Text>
              ) : (
                <Typography.Text type="secondary">选择出生时间后显示倒计时。</Typography.Text>
              )}
            </Card>
          </Space>
        </Card>
      </Content>
    </Layout>
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ConfigProvider>
      <App />
    </ConfigProvider>
  </React.StrictMode>
);
