// src/schemas/breastSchema.js - 乳腺产品扩展配置
import { baseSchema } from './baseSchema';

export const breastSchema = {
  ...baseSchema,
  sections: [
    ...baseSchema.sections,
    {
      id: "breastExamination",
      title: "乳腺专科检查",
      fields: [
        {
          id: "birads",
          type: "custom",  // 自定义字段类型
          label: "BI-RADS 分类",
          required: true,
          component: "BIRADSField",  // 指定使用的自定义组件
          validation: {
            required: { value: true, message: "请选择BI-RADS分类" }
          },
          visible: true,
          // 字段特定的配置
          biradsOptions: [
            { value: 0, label: "0 - 需要补充影像" },
            { value: 1, label: "1 - 阴性" },
            { value: 2, label: "2 - 良性发现" },
            { value: 3, label: "3 - 可能良性" },
            { value: 4, label: "4 - 可疑恶性" },
            { value: 5, label: "5 - 高度怀疑恶性" },
            { value: 6, label: "6 - 已活检证实恶性" }
          ]
        },
        {
          id: "breastDensity",
          type: "select",
          label: "乳腺密度",
          required: true,
          options: [
            { value: "a", label: "A类 - 脂肪型" },
            { value: "b", label: "B类 - 散在纤维腺体型" },
            { value: "c", label: "C类 - 不均匀致密型" },
            { value: "d", label: "D类 - 极度致密型" }
          ],
          validation: {
            required: { value: true, message: "请选择乳腺密度" }
          },
          visible: {
            conditions: [
              { field: "birads", operator: "!=", value: 0 }  // 当BI-RADS不为0时显示
            ]
          }
        },
        {
          id: "calcification",
          type: "checkbox-group",
          label: "钙化特征",
          options: [
            { value: "macrocalcification", label: "粗大钙化" },
            { value: "microcalcification", label: "微小钙化" },
            { value: "pleomorphic", label: "多形性钙化" }
          ],
          visible: {
            conditions: [
              { field: "birads", operator: ">=", value: 3 }  // BI-RADS >=3时显示
            ]
          }
        }
      ]
    }
  ]
};