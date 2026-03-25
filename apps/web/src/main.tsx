import React, { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import {
  ConfigProvider,
  Layout,
  Space,
  Typography,
  Card,
  DatePicker,
  Statistic,
  Row,
  Col,
  Tag
} from "antd";
import dayjs, { Dayjs } from "dayjs";
import "antd/dist/reset.css";
import "./styles.css";
import RetirementGauge from "./components/RetirementGauge";

const { Header, Content } = Layout;
const RETIREMENT_AGE = 60;

/**
 * 将秒数拆分成更友好的时间单位，便于在界面上展示倒计时信息。
 */
function formatRemaining(totalSeconds: number) {
  if (totalSeconds <= 0) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0
    };
  }

  const minutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);

  return {
    years,
    months,
    days: days % 30,
    hours: hours % 24,
    minutes: minutes % 60
  };
}

function App() {
  /**
   * 通过 ticker 每秒刷新一次当前时间，实现“退休时间及时显示”。
   */
  const [now, setNow] = useState(dayjs());
  const [birthday, setBirthday] = useState<Dayjs | null>(dayjs("1995-01-01"));

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(dayjs());
    }, 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  /**
   * 退休日期规则：
   * 当前实现为“满 60 周岁退休”。
   * 仅基于出生年月日即可计算，满足本次需求。
   */
  const retirementDate = useMemo(() => {
    if (!birthday) {
      return null;
    }
    return birthday.add(RETIREMENT_AGE, "year").startOf("day");
  }, [birthday]);

  const age = useMemo(() => {
    if (!birthday) {
      return 0;
    }
    return now.diff(birthday, "year", true);
  }, [birthday, now]);

  const retirementProgress = useMemo(() => {
    const percent = (age / RETIREMENT_AGE) * 100;
    return Math.max(0, Math.min(100, Number(percent.toFixed(1))));
  }, [age]);

  const remainingSeconds = useMemo(() => {
    if (!retirementDate) {
      return 0;
    }
    return retirementDate.diff(now, "second");
  }, [retirementDate, now]);

  const remain = useMemo(() => formatRemaining(remainingSeconds), [remainingSeconds]);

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
          退休时间计算器（桌面版）
        </Typography.Title>
      </Header>
      <Content className="main-content">
        <Card className="main-card">
          <Space orientation="vertical" size={20} style={{ width: "100%" }}>
            <Space align="center">
              <Typography.Title level={4} style={{ margin: 0 }}>
                输入出生日期，实时查看退休时间
              </Typography.Title>
              <Tag color={isRetired ? "success" : "processing"}>
                {isRetired ? "已退休" : "未退休"}
              </Tag>
            </Space>

            <Row gutter={[16, 16]}>
              <Col span={24}>
                <DatePicker
                  style={{ width: "100%" }}
                  value={birthday}
                  onChange={setBirthday}
                  placeholder="请选择出生日期"
                  allowClear
                />
              </Col>
              <Col xs={24} md={12}>
                <Card className="stat-card">
                  <Statistic title="当前时间" value={now.format("YYYY-MM-DD HH:mm:ss")} />
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card className="stat-card">
                  <Statistic
                    title="退休日期（60周岁）"
                    value={retirementDate ? retirementDate.format("YYYY-MM-DD") : "请选择出生日期"}
                  />
                </Card>
              </Col>
            </Row>

            <Card className="countdown-card">
              <Typography.Title level={5}>退休倒计时</Typography.Title>
              {retirementDate ? (
                <Row gutter={[16, 16]}>
                  <Col xs={12} md={4}>
                    <Statistic title="年" value={remain.years} />
                  </Col>
                  <Col xs={12} md={4}>
                    <Statistic title="月" value={remain.months} />
                  </Col>
                  <Col xs={12} md={4}>
                    <Statistic title="日" value={remain.days} />
                  </Col>
                  <Col xs={12} md={4}>
                    <Statistic title="时" value={remain.hours} />
                  </Col>
                  <Col xs={12} md={4}>
                    <Statistic title="分" value={remain.minutes} />
                  </Col>
                </Row>
              ) : (
                <Typography.Text type="secondary">选择出生日期后自动开始计算。</Typography.Text>
              )}
            </Card>

            <Card className="progress-card">
              <Typography.Title level={5}>人生进度（趣味动画）</Typography.Title>
              <RetirementGauge percent={retirementProgress} subtitle="进度估算" />
              <Typography.Text type="secondary">
                按 60 周岁退休规则估算，当前年龄约 {age.toFixed(1)} 岁。
              </Typography.Text>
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
