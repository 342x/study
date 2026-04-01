// src/schemas/cardiacSchema.js - 心脏产品配置
import { baseSchema } from './baseSchema';

export const cardiacSchema = {
  ...baseSchema,
  sections: [
    ...baseSchema.sections,
    {
      id: "cardiacExamination",
      title: "心脏专科检查",
      fields: [
        {
          id: "ejectionFraction",
          type: "slider",
          label: "射血分数 (EF%)",
          required: true,
          min: 0,
          max: 100,
          step: 1,
          defaultValue: 60,
          validation: {
            required: { value: true, message: "请输入射血分数" },
            min: { value: 30, message: "射血分数不能低于30%" },
            max: { value: 80, message: "射血分数不能高于80%" }
          },
          visible: true
        },
        {
          id: "wallMotion",
          type: "select",
          label: "室壁运动",
          required: true,
          options: [
            { value: "normal", label: "正常" },
            { value: "hypokinesis", label: "运动减弱" },
            { value: "akinesis", label: "运动消失" },
            { value: "dyskinesis", label: "矛盾运动" }
          ],
          visible: true
        },
        {
          id: "customField",
          type: "custom",
          label: "自定义心脏指标",
          component: "CustomCardiacField",
          visible: true
        }
      ]
    }
  ]
};