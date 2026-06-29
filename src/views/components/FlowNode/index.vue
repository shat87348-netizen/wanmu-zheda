<template>
  <div class="wrap">
    <!-- <div class="back-btn">
      <a-button ghost @click="rollback" icon="rollback" style="border: none">回到主页</a-button>
    </div> -->
    <BtnNode :nodes="nodes" @node-click="onNodeClick" />
  </div>
</template>
<script>
import BtnNode from "@/components/BtnNode";
export default {
  name: "ProcessFlow",
  components: {
    BtnNode,
  },
  // props: {
  //   nodes: {
  //     type: Array,
  //     required: true,
  //     validator: (val) => {
  //       return val.every(node => ['pending', 'active', 'done'].includes(node.status))
  //     }
  //   }
  // },
  data() {
    return {
      flowNodes: [
        { key: "start", name: "开始", status: "done", icon: "play-circle" },
        { key: "zdjc", name: "ZD检测识别", status: "active", icon: "scan" },
        { key: "txpp", name: "图像匹配", status: "pending", icon: "picture" },
        { key: "hsxx", name: "HS信息提取", status: "pending", icon: "table" },
        {
          key: "zhhs",
          name: "综合HS估计",
          status: "pending",
          icon: "line-chart",
        },
        { key: "end", name: "结束", status: "done", icon: "stop" },
      ],
    };
  },
  computed: {
    nodes() {
      const path = this.$route.path;
      let arr = [...this.flowNodes];
      if (path.startsWith("/image/comparedamage")) {
        arr[1]["status"] = "active";
        arr[2]["status"] = "active";
        arr[3]["status"] = "active";
        arr[4]["status"] = "active";
      } else if (path.startsWith("/image/extrinfo")) {
        arr[1]["status"] = "active";
        arr[2]["status"] = "active";
        arr[3]["status"] = "active";
      } else if (path.startsWith("/image/imgmatching")) {
        arr[1]["status"] = "active";
        arr[2]["status"] = "active";
      } else if (path.startsWith("/image//firepoint")) {
        arr[1]["status"] = "active";
      }
      return [...arr];
    },
  },

  methods: {
    onNodeClick({ node }) {
      if (node.key === "start" || node.key === "end") {
        return;
      }

      switch (node.key) {
        case "zdjc":
          this.toPage("/image/firepoint");
          break;
        case "txpp":
          this.toPage("/image/imgmatching");
          break;
        case "hsxx":
          this.toPage("/image/extrinfo");
          break;
        default:
          this.toPage("/image/comparedamage");
      }
    },
    toPage(uri) {
      this.$router.push(uri).catch(() => {});
    },
    rollback() {
      this.$router.push("/admin/dashbord/history").catch(() => {});
    },
  },
};
</script>
<style lang="less" scoped>
.wrap {
  .back-btn {
    text-align: left;
  }
}
</style>
