import Vue from "vue";
import {
  Affix,
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  Divider,
  Drawer,
  Dropdown,
  Form,
  FormModel,
  Icon,
  Input,
  InputNumber,
  Layout,
  Menu,
  message,
  Modal,
  Pagination,
  Popover,
  Progress,
  Radio,
  Row,
  Select,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Spin,
  Skeleton,
  Empty,
} from "ant-design-vue";

// 按需注册组件
Vue.use(Button);
Vue.use(Menu);
Vue.use(Icon);
Vue.use(Row);
Vue.use(Col);
Vue.use(Card);
Vue.use(Tag);
Vue.use(Badge);
Vue.use(Modal);
Vue.use(Form);
Vue.use(Input);
Vue.use(Switch);
Vue.use(Select);
Vue.use(Radio);
Vue.use(Drawer);
Vue.use(Table);
Vue.use(Affix);
Vue.use(Divider);
Vue.use(Popover);
Vue.use(FormModel);
Vue.use(Pagination);
Vue.use(Dropdown);
Vue.use(Checkbox);
Vue.use(Layout);
Vue.use(Tooltip);
Vue.use(InputNumber);
Vue.use(Tabs);
Vue.use(Progress);
Vue.use(Spin);
Vue.use(Skeleton);
Vue.use(Empty);

Vue.prototype.$message = message;
Vue.prototype.$confirm = Modal.confirm;
Vue.prototype.$info = Modal.info;
Vue.prototype.$success = Modal.success;
Vue.prototype.$error = Modal.error;
Vue.prototype.$warning = Modal.warning;
