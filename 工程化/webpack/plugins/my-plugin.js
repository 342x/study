// plugins/my-plugin.js
/**
 * Plugin 是一个带有 apply 方法的类
 * 可以在构建流程的不同阶段介入
 */
class MyPlugin {
  constructor(options) {
    this.options = options;
    console.log('📦 插件创建，配置：', options);
  }

  apply(compiler) {
    // 在编译开始前触发
    compiler.hooks.compile.tap('MyPlugin', () => {
      console.log('🚀 编译开始！');
    });

    // 在生成资源到 output 目录前触发
    compiler.hooks.emit.tapAsync('MyPlugin', (compilation, callback) => {
      console.log('📝 即将输出文件，当前文件列表：');
      
      // compilation.assets 包含了所有即将输出的文件
      Object.keys(compilation.assets).forEach(filename => {
        console.log(`  - ${filename} (${compilation.assets[filename].size()} bytes)`);
      });

      // 添加一个自定义文件
      compilation.assets['build-info.json'] = {
        source: () => JSON.stringify({
          timestamp: Date.now(),
          files: Object.keys(compilation.assets),
          options: this.options
        }, null, 2),
        size: () => 123
      };

      callback();
    });

    // 编译完成后触发
    compiler.hooks.done.tap('MyPlugin', (stats) => {
      console.log('✅ 编译完成！耗时：', stats.time, 'ms');
    });
  }
}

module.exports = MyPlugin;