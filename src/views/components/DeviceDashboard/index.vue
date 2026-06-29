<template>
  <div class="device-info-panel">
    <a-card :bordered="false" class="info-card">
      <!-- 信息列表 -->
      <div class="info-list">
        <!-- 最近上报时间 -->
        <div class="info-item">
          <div class="info-label">
            <a-icon type="clock-circle" />
            <span>最近上报时间</span>
          </div>
          <div class="info-value">{{ deviceInfo.lastReportTime }}</div>
        </div>

        <!-- 设备号 -->
        <div class="info-item">
          <div class="info-label">
            <a-icon type="desktop" />
            <span>设备号</span>
          </div>
          <div class="info-value">{{ deviceInfo.serialNumber }}</div>
        </div>

        <!-- CPU 使用率 -->
        <div class="info-item">
          <div class="info-label">
            <a-icon type="compass" />
            <span>CPU</span>
          </div>
          <div class="info-value">
            <span class="percentage">{{ deviceInfo.cpu }}%</span>
            <a-progress
              :percent="deviceInfo.cpu"
              :show-info="false"
              stroke-color="#1aa5c4"
              trail-color="#2a2a2a"
              class="custom-progress"
            />
          </div>
        </div>

        <!-- 内存 -->
        <div class="info-item">
          <div class="info-label">
            <a-icon type="database" />
            <span>内存</span>
          </div>
          <div class="info-value">
            <span class="usage-text">{{ deviceInfo.memory?.used }} / {{ deviceInfo.memory?.total }}</span>
            <a-progress
              :percent="deviceInfo.memory?.percent ?? 0"
              :show-info="false"
              stroke-color="#45ad8d"
              trail-color="#2a2a2a"
              class="custom-progress"
            />
          </div>
        </div>

        <!-- 硬盘 -->
        <div class="info-item">
          <div class="info-label">
            <a-icon type="hdd" />
            <span>硬盘</span>
          </div>
          <div class="info-value">
            <span class="usage-text">{{ deviceInfo.disk?.used }} / {{ deviceInfo.disk?.total }}</span>
            <a-progress
              :percent="deviceInfo.disk?.percent ?? 0"
              :show-info="false"
              stroke-color="#ecbe84"
              trail-color="#2a2a2a"
              class="custom-progress"
            />
          </div>
        </div>

        <!-- NPU -->
        <div class="info-item">
          <div class="info-label">
            <a-icon type="rocket" />
            <span>NPU</span>
          </div>
          <div class="info-value">
            <span class="usage-text">{{ deviceInfo.npu?.used }} / {{ deviceInfo.npu?.total }}</span>
            <a-progress
              :percent="deviceInfo.npu?.percent ?? 0"
              :show-info="false"
              stroke-color="#eb2f96"
              trail-color="#2a2a2a"
              class="custom-progress"
            />
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script>
export default {
  name: "DeviceInfoPanel",
  props: {
    deviceInfo: {
      type: Object,
      required: true,
      default: () => ({
        lastReportTime: null,
        serialNumber: "XX-1",
        cpu: 60, // 百分比
        memory: {
          used: "0.0GB",
          total: "0.0GB",
          percent: 0.0, // 5.4/8 = 0.675
        },
        disk: {
          used: "0GB",
          total: "0GB",
          percent: 0, // 60/500 = 0.12
        },
        npu: {
          used: "0.0GB",
          total: "0.0GB",
          percent: 0.0,
        },
      }),
    },
  },
};
</script>

<style lang="less" scoped>
// 黑色主题变量
@bg-card: #141414;
@border-card: #2a2a2a;
@text-primary: rgba(255, 255, 255, 0.85);
@text-secondary: rgba(255, 255, 255, 0.65);
@item-hover: #1f1f1f;
@progress-trail: #2a2a2a;

.device-info-panel {
  //   padding: 20px;
  background: transparent; // 继承父级深色背景

  .info-card {
    background: @bg-card;
    // border-radius: 4px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    // border: 1px solid @border-card;
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      border-color: #3a3a3a;
    }

    // 卡片标题
    .card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 500;
      color: @text-primary;

      .anticon {
        font-size: 20px;
        color: #1aa5c4;
      }
    }
  }

  // 信息列表容器
  .info-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  // 每个信息条目
  .info-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid @border-card;
    transition: background 0.2s;

    &:last-child {
      border-bottom: none;
    }

    &:hover {
      background: @item-hover;
      margin: 0 -12px;
      padding-left: 12px;
      padding-right: 12px;
      border-radius: 8px;
    }

    .info-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: @text-secondary;
      min-width: 60px;

      .anticon {
        font-size: 16px;
        color: #1aa5c4;
      }
    }

    .info-value {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 16px;
      font-size: 14px;
      color: @text-primary;
      font-weight: 500;

      .percentage {
        min-width: 40px;
        text-align: right;
      }

      .usage-text {
        min-width: 140px;
        text-align: right;
        font-family: monospace;
        letter-spacing: 0.5px;
      }

      // 自定义进度条样式
      .custom-progress {
        width: 80px;
        margin-bottom: 0;

        /deep/ .ant-progress-bg {
          height: 8px !important;
          border-radius: 4px;
        }
        /deep/ .ant-progress-inner {
          background-color: @progress-trail;
          border-radius: 4px;
        }
      }
    }
  }

  // 响应式：小屏幕下进度条宽度自适应
  @media (max-width: 576px) {
    .info-item {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;

      .info-label {
        min-width: auto;
      }

      .info-value {
        width: 100%;
        justify-content: space-between;

        .custom-progress {
          width: 60%;
        }
      }
    }
  }
}
</style>
