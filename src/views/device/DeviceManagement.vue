<template>
  <div class="device-management">
    <!-- 顶部工具栏 -->
    <div class="toolbar" v-if="!isEmpty">
      <a-button-group>
        <a-button icon="plus" @click="showAddModal">添加</a-button>
        <a-button type="primary" icon="edit" :disabled="selectedDevices.length !== 1" @click="showEditModal"
          >修改</a-button
        >
        <a-button icon="delete" type="danger" @click="handleDelete" :disabled="selectedDevices.length === 0"
          >删除</a-button
        >
      </a-button-group>
    </div>
    <div v-if="isEmpty">
      <empty-drone @add="showAddModal" />
    </div>
    <div v-else>
      <!-- 无人机区域 -->
      <div class="section" v-if="drones.length !== 0">
        <h2 class="section-title"><a-icon type="appstore" /><span class="title">无人机</span></h2>
        <div class="ct-wrap">
          <a-row :gutter="[16, 16]" type="flex" wrap>
            <a-col :xs="24" :sm="12" :md="6" v-for="drone in drones" :key="drone.id">
              <a-card
                :bordered="false"
                class="device-card"
                :class="{ selected: isSelected(drone) }"
                @click.stop="handleCardClick(drone, $event)"
                @dblclick.stop="handleCardDblClick(drone, $event)"
                :style="{
                  background: drone.status === '运行中' || drone.status === '就绪' ? 'rgb(18 25 33)' : 'rgb(34 41 49)',
                }"
              >
                <div class="device-wrap">
                  <div class="dvice-name">
                    {{ drone.name }}
                  </div>
                  <div class="card-content">
                    <div class="card-left">
                      <img :src="u32" :alt="drone.name" class="img-can" />
                    </div>
                    <div class="card-right">
                      <div class="info-row">
                        <tail-arrow size="16" :color="tailColor" :stroke-width="1.8" />
                        <span class="label">IP：</span>{{ drone.ip }}
                      </div>
                      <div class="info-row" v-if="drone.taskId">
                        <tail-arrow size="16" :color="tailColor" :stroke-width="1.8" />
                        <span class="label">任务ID：</span>{{ drone.taskId }}
                      </div>
                      <div class="info-row">
                        <tail-arrow size="16" :color="tailColor" :stroke-width="1.8" />
                        <span class="label">当前状态：</span>
                        <span :style="{ color: statusColor(drone.status) }">{{ statusName(drone.status) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </a-card>
            </a-col>
          </a-row>
        </div>
      </div>

      <!-- 仿真卫星区域 -->
      <div class="section" v-if="satellites.length !== 0">
        <h2 class="section-title"><a-icon type="appstore" /><span class="title">仿真卫星</span></h2>
        <div class="ct-wrap">
          <a-row :gutter="[16, 16]" type="flex" wrap>
            <a-col :xs="24" :sm="12" :md="6" v-for="sat in satellites" :key="sat.id">
              <a-card
                :bordered="false"
                class="device-card"
                :class="{ selected: isSelected(sat) }"
                @click.stop="handleCardClick(sat, $event)"
                @dblclick.stop="handleCardDblClick(sat, $event)"
              >
                <div class="device-wrap">
                  <div class="dvice-name">
                    {{ sat.name }}
                  </div>
                  <div class="card-content">
                    <div class="card-left">
                      <img :src="u89" :alt="sat.name" class="img-can" />
                    </div>
                    <div class="card-right">
                      <div class="info-row">
                        <tail-arrow size="16" :color="tailColor" :stroke-width="1.8" />
                        <span class="label">IP：</span>{{ sat.ip }}
                      </div>
                      <div class="info-row">
                        <tail-arrow size="16" :color="tailColor" :stroke-width="1.8" />
                        <span class="label">当前状态：</span>
                        <span :style="{ color: statusColor(sat.status) }">{{ statusName(sat.status) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </a-card>
            </a-col>
          </a-row>
        </div>
      </div>
    </div>

    <!-- 新增无人机弹窗 -->
    <a-modal :title="isAdd ? '新增设备' : '修改设备'" v-model="modalVisible" :footer="null" @cancel="closeModal">
      <a-form-model ref="ruleForm" :model="editForm" :rules="rules" @submit.prevent="handleAdd">
        <a-form-model-item label="名称" prop="name" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
          <a-input v-model="editForm.name" placeholder="请输入名称" />
        </a-form-model-item>
        <a-form-model-item label="IP" prop="ip" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
          <a-input v-model="editForm.ip" placeholder="请输入IP" />
        </a-form-model-item>
        <a-form-model-item label="设备类型" prop="category" :label-col="{ span: 4 }" :wrapper-col="{ span: 20 }">
          <a-select v-model="editForm.category" placeholder="请选择设备类型">
            <a-select-option :value="0">无人机</a-select-option>
            <a-select-option :value="1">仿真卫星 </a-select-option>
          </a-select>
        </a-form-model-item>
        <a-form-model-item :wrapper-col="{ span: 20, offset: 4 }">
          <div class="modal-buttons">
            <a-button @click="handleTestConnect">测试联通</a-button>
            <a-button v-if="isAdd" type="primary" html-type="submit">添加</a-button>
            <a-button v-else type="primary" @click="handleEdit">修改</a-button>
            <a-button @click="handleClear">清空</a-button>
          </div>
        </a-form-model-item>
      </a-form-model>
    </a-modal>
  </div>
</template>

<script>
import { list, batchDelete, update, create } from "@/api/device";
import u32 from "@/assets/u32.png";
import u89 from "@/assets/u89.png";
import TailArrow from "@/components/TailArrow";
import EmptyDrone from "../components/EmptyDrone";
import { isIp } from "@/utils/validate";
export default {
  name: "DeviceManagement",
  components: {
    TailArrow,
    EmptyDrone,
  },
  data() {
    return {
      tailColor: "#9ca7b2",
      isActual: false, // false=仿真，true=实装
      u32,
      u89,
      drones: [
        // {
        //   id: 123,
        //   name: "无人机1",
        //   ip: "192.168.1.101",
        //   taskId: "实装-XX任务-20260202100000",
        //   status: "运行中",
        //   img: u32,
        //   category: 0,
        // },
        // {
        //   id: 124,
        //   name: "无人机2",
        //   ip: "192.168.1.102",
        //   taskId: "实装-XX任务-20260202100000",
        //   status: "就绪",
        //   img: u32,
        //   category: 0,
        // },
        // {
        //   id: 125,
        //   name: "无人机3",
        //   ip: "192.168.1.103",
        //   taskId: "实装-XX任务-20260202100000",
        //   status: "就绪",
        //   img: u32,
        //   category: 0,
        // },
        // {
        //   id: 126,
        //   name: "无人机2",
        //   ip: "192.168.1.102",
        //   taskId: "实装-XX任务-20260202100000",
        //   status: "就绪",
        //   img: u32,
        //   category: 0,
        // },
        // {
        //   id: 127,
        //   name: "无人机3",
        //   ip: "192.168.1.103",
        //   taskId: "实装-XX任务-20260202100000",
        //   status: "就绪",
        //   img: u32,
        //   category: 0,
        // },
        // {
        //   id: 100,
        //   name: "无人机4",
        //   ip: "192.168.1.104",
        //   taskId: "实装-XX任务-20260202100000",
        //   status: "离线",
        //   img: u32,
        //   category: 0,
        // },
      ],
      satellites: [
        // {
        //   id: 128,
        //   name: "仿真卫星1",
        //   ip: "192.168.1.106",
        //   status: "离线",
        //   img: u89,
        //   category: 1,
        // },
        // {
        //   id: 129,
        //   name: "仿真卫星2",
        //   ip: "192.168.1.107",
        //   status: "离线",
        //   img: u89,
        //   category: 1,
        // },
        // {
        //   id: 130,
        //   name: "仿真卫星3",
        //   ip: "192.168.1.108",
        //   status: "离线",
        //   img: u89,
        //   category: 1,
        // },
        // {
        //   id: 131,
        //   name: "仿真卫星1",
        //   ip: "192.168.1.106",
        //   status: "离线",
        //   img: u89,
        //   category: 1,
        // },
        // {
        //   id: 134,
        //   name: "仿真卫星2",
        //   ip: "192.168.1.107",
        //   status: "离线",
        //   img: u89,
        //   category: 1,
        // },
        // {
        //   id: 135,
        //   name: "仿真卫星3",
        //   ip: "192.168.1.108",
        //   status: "离线",
        //   img: u89,
        //   category: 1,
        // },
      ],
      modalVisible: false,
      newlyAdded: null, // 记录最新添加的无人机名称，用于高亮边框
      selectedDevices: [], // 存储选中设备的 id
      editForm: {
        id: undefined,
        name: "",
        ip: "",
        category: undefined, // 设备类型
        taskId: "",
      },
      editingDeviceid: null, // 当前正在编辑的设备 id
      isAdd: false, //区分表单新增和修改
      rules: {
        name: [
          { required: true, message: "请输入名称", trigger: "blur" },
          // { min: 3, max: 5, message: "Length should be 3 to 5", trigger: "blur" },
        ],
        category: [{ required: true, message: "请选择设备类型", trigger: "change" }],
        ip: [
          { required: true, message: "请输入IP", trigger: "blur" },
          { validator: this.validateIp, trigger: "blur" },
        ],
      },
      // 轮询接口，便于设备状态更新，不采用setInterval防止请求堆积
      timer: null,
    };
  },
  created() {
    this.fetchDevices();
  },
  mounted() {},
  computed: {
    isEmpty() {
      return this.drones.length === 0 && this.satellites.length === 0;
    },
    mode() {
      // 0 仿真 1 实装
      return this.$store.getters.mode;
    },
  },
  methods: {
    validateIp(rule, value, callback) {
      if (!value) {
        callback();
        return;
      }
      if (isIp(value)) {
        return callback();
      }
      callback(new Error("请输入有效的 IP地址"));
    },
    statusColor(status) {
      const map = {
        1: "#45AD8D",
        0: "#4E9ADE",
        "-1": "#CCC",
      };
      return map[status] || "#CCC";
    },
    statusName(status) {
      const map = {
        1: "运行中",
        0: "就绪E",
        "-1": "离线",
      };
      return map[status] || "离线";
    },

    showAddModal() {
      // 可选：重置表单
      this.modalVisible = true;
      this.isAdd = true;
      this.$refs.ruleForm.resetFields();
    },
    closeModal() {
      this.modalVisible = false;
      this.$refs.ruleForm.resetFields();
    },
    handleTestConnect() {
      // 模拟测试联通
      this.$message.info("测试联通功能（模拟）");
    },
    handleAdd() {
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          // 构造新无人机对象
          this.editForm.id = new Date().getMilliseconds();
          const newDrone = {
            ...this.editForm,
            status: "离线", // 默认状态
            uid: "drone_" + Date.now() + Math.random(),
          };
          create(newDrone).then(res => {
            if (res.code === 0) {
              newDrone.id = res.data;
              // 添加到列表
              if (newDrone.category === 0) {
                this.drones.push(newDrone);
              } else {
                this.satellites.push(newDrone);
              }

              // 设置新添加项高亮
              this.newlyAdded = newDrone.name;
              // 关闭弹窗
              this.modalVisible = false;
              this.$refs.ruleForm.resetFields();
              // 可选：提示成功
              return this.$message.success("添加成功");
            }
            return this.$message.error(res.msg);
          });
        }
      });
    },
    handleClear() {
      // 清空表单
      this.$refs.ruleForm.resetFields();
    },

    // 判断设备是否被选中
    isSelected(device) {
      return this.selectedDevices.includes(device.id);
    },
    // 卡片点击处理
    handleCardClick(device, event) {
      if (event.ctrlKey) {
        // Ctrl + 点击：切换选中状态
        const index = this.selectedDevices.indexOf(device.id);
        if (index === -1) {
          this.selectedDevices.push(device.id);
        } else {
          this.selectedDevices.splice(index, 1);
        }
      } else {
        // 普通点击：清除所有选中，然后选中当前项
        this.selectedDevices = [device.id];
      }
    },
    // 点击空白区域（最外层容器）清除所有选中
    clearSelection() {
      this.selectedDevices = [];
    },
    // 删除选中设备
    handleDelete() {
      this.$confirm({
        title: "确认删除",
        content: `确定要删除选中的 ${this.selectedDevices.length} 个设备吗？`,
        okText: "确认",
        cancelText: "取消",
        onOk: () => {
          batchDelete(this.selectedDevices).then(res => {
            if (res.code === 0) {
              // 执行删除逻辑
              this.drones = this.drones.filter(drone => !this.selectedDevices.includes(drone.id));
              this.satellites = this.satellites.filter(sat => !this.selectedDevices.includes(sat.id));
              this.selectedDevices = [];
              return this.$message.success("删除成功");
            }
            this.$message.error(res.msg);
          });
        },
        onCancel() {
          // this.$message.info('已取消删除');
        },
      });
    },
    // 显示修改模态框
    showEditModal() {
      if (this.selectedDevices.length !== 1) {
        this.$message.warning("请仅选中一个设备进行修改");
        return;
      }
      this.isAdd = false;
      const id = this.selectedDevices[0];
      let device = this.findDeviceByid(id);
      if (!device) return;

      this.editingDeviceid = id;
      Object.assign(this.editForm, {
        id,
        name: device.name,
        ip: device.ip,
        taskId: device.taskId || "",
        category: device.category,
      });
      this.modalVisible = true;
    },

    // 根据 id 查找设备（无人机或卫星）
    findDeviceByid(id) {
      return this.drones.find(d => d.id === id) || this.satellites.find(s => s.id === id);
    },

    // 提交修改
    handleEdit() {
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          // 找到设备并更新
          let device = this.findDeviceByid(this.editingDeviceid);
          if (!device) {
            this.$message.error("设备不存在");
            return;
          }

          device.name = this.editForm.name;
          device.ip = this.editForm.ip;
          device.taskId = this.editForm.taskId || null; // 如果为空则设为 null
          device.category = this.editForm.category;
          update(device).then(res => {
            if (res.code === 0) {
              this.$message.success("修改成功");
              this.modalVisible = false;
              this.selectedDevices = []; // 可选：修改后清除选中
              return;
            }
            this.$message.error(res.msg);
          });
        }
      });
    },

    // 清空修改表单（但一般关闭时无需清空，下次打开会重新填充）
    resetEditForm() {
      Object.assign(this.editForm, { name: "", ip: "", taskId: "" });
      this.editingDeviceid = null;
    },

    handleCardDblClick(device, event) {
      // 双击逻辑，例如打开修改模态框
      console.log(device, event);
      // if (device.status === "运行中") {
      //   if (this.mode === 1) {
      //     return this.$router.push("/image/analysis/extrinfo").catch(() => {});
      //   }
      //   return this.$router.push("/admin/dashbord/task-begin").catch(() => {});
      // } else if (device.status === "就绪") {
      //   if (this.mode === 1) {
      //     return this.$router.push("/admin/tasktlp").catch(() => {});
      //   }
      //   return this.$router.push("/admin/dashbord/task-begin").catch(() => {});
      // }
      // this.$message.info("运行中的设备才可跳转到执行页面");
    },

    fetchDevices() {
      this.fetchData();
    },

    async fetchData() {
      try {
        await list().then(res => {
          if (res.code === 0) {
            let devices = res.data;
            this.drones = devices.filter(d => d.category === 0);
            this.satellites = devices.filter(d => d.category === 1);
          }
        });
      } finally {
        // 无论成功还是失败，都等待 5 秒后执行下一次
        this.timer = setTimeout(this.fetchData, 5000);
      }
    },

    clearTimer() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    },
  },
  beforeDestroy() {
    this.clearTimer();
  },
};
</script>

<style lang="less" scoped>
.device-card.selected {
  border: 1px solid rgba(66, 159, 132, 1) !important;
  box-shadow: 0px 0px 2px rgba(0, 0, 0, 0.16);
}

.device-management {
  padding-left: 24px;
  padding-right: 24px;

  .toolbar {
    height: 60px;
    line-height: 60px;
    text-align: right;
  }

  .section {
    margin-bottom: 32px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    .section-title {
      padding-left: 10px;
      padding-right: 10px;
      font-size: 16px;
      font-weight: 600;
      text-align: left;
      color: rgba(255, 255, 255, 0.8);
      height: 30px;
      line-height: 30px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);

      .title {
        font-size: 14px;
        margin-left: 2px;
      }
    }
    .ct-wrap {
      padding-left: 10px;
      padding-right: 10px;
      padding-bottom: 20px;
      .device-card {
        // border-radius: 4px;
        background: rgb(34 41 49);
        .device-wrap {
          color: rgba(2555, 255, 255, 0.8);
          font-size: 14px;
          .dvice-name {
            text-align: left;
          }
          .card-content {
            margin-top: 10px;
            display: flex;
            align-items: center;
            gap: 16px;

            .card-left {
              flex-shrink: 0;
              width: 80px;
              height: 80px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 4px;
              .img-can {
                width: 100%;
                height: 100%;
                object-fit: contain;
              }
            }
            .card-right {
              flex: 1;
              min-width: 0; /* 防止内容溢出 */
              line-height: 1.8;
              display: flex;
              flex-direction: column;
              justify-content: space-around;
              text-align: left;
              .info-row {
                display: flex;
                margin-bottom: 4px;
                color: rgba(288, 255, 255, 0.8);
                font-size: 12px;
                .label {
                  width: 70px;
                  /* color: #8c8c8c; */
                  color: rgba(255, 255, 255, 0.6);
                  flex-shrink: 0;
                  text-align: right;
                }
              }
            }
          }
        }
      }
    }
  }
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.new-item-border {
  border: 2px solid #1aa5c4 !important;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.modal-buttons {
  display: flex;
  gap: 8px;
}
</style>
