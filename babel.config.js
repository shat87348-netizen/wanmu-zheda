module.exports = {
  presets: ["@vue/cli-plugin-babel/preset"],
  plugins: [
    [
      "import",
      {
        libraryName: "ant-design-vue",
        libraryDirectory: "es",
        style: true, // 加载 less 样式源文件，如果你需要定制主题请保留为 true；如果不需要定制，可改为 'css' 直接加载 css
      },
    ],
  ],
};
