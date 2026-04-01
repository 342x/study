module.exports = {
  plugins: ['import', 'boundaries'],
  
  settings: {
    'boundaries/elements': [
      {
        type: 'presentation',
        pattern: 'src/presentation/*'
      },
      {
        type: 'application',
        pattern: 'src/application/*'
      },
      {
        type: 'domain',
        pattern: 'src/domain/*'
      },
      {
        type: 'infrastructure',
        pattern: 'src/infrastructure/*'
      }
    ]
  },
  
  rules: {
    // 核心规则：限制导入方向
    'boundaries/no-import': ['error', {
      default: 'disallow',
      rules: [
        {
          // 表现层可以导入所有层
          from: ['presentation'],
          allow: ['application', 'domain', 'infrastructure']
        },
        {
          // 应用层只能导入领域层和基础设施层
          from: ['application'],
          allow: ['domain', 'infrastructure']
        },
        {
          // 领域层只能导入自己（禁止导入其他层）
          from: ['domain'],
          allow: []
        },
        {
          // 基础设施层可以导入领域层
          from: ['infrastructure'],
          allow: ['domain']
        }
      ]
    }]
  }
};