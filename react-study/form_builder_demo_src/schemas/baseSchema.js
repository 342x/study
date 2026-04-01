// src/schemas/baseSchema.js
export const baseSchema = {
  version: "1.0",
  sections: [
    {
      id: "patientInfo",
      title: "患者基本信息",
      fields: [
        {
          id: "name",
          type: "text",
          label: "患者姓名",
          required: true,
          placeholder: "请输入患者姓名",
          validation: {
            required: { value: true, message: "患者姓名不能为空" },
            minLength: { value: 2, message: "姓名至少2个字符" },
            pattern: { value: "^[\\u4e00-\\u9fa5a-zA-Z]+$", message: "姓名只能包含中英文" }
          },
          visible: true
        },
        {
          id: "age",
          type: "number",
          label: "年龄",
          required: true,
          validation: {
            required: { value: true, message: "年龄不能为空" },
            min: { value: 0, message: "年龄不能小于0" },
            max: { value: 120, message: "年龄不能大于120" }
          },
          visible: true
        },
        {
          id: "gender",
          type: "select",
          label: "性别",
          required: true,
          options: [
            { value: "male", label: "男" },
            { value: "female", label: "女" }
          ],
          validation: {
            required: { value: true, message: "请选择性别" }
          },
          visible: true
        },
        {
          id: "phone",
          type: "tel",
          label: "联系电话",
          required: false,
          placeholder: "请输入手机号",
          validation: {
            pattern: { value: "^1[3-9]\\d{9}$", message: "请输入正确的手机号" }
          },
          visible: true
        }
      ]
    },
    {
      id: "examination",
      title: "检查信息",
      fields: [
        {
          id: "examinationDate",
          type: "date",
          label: "检查日期",
          required: true,
          validation: {
            required: { value: true, message: "请选择检查日期" }
          },
          visible: true
        },
        {
          id: "examinationType",
          type: "radio",
          label: "检查类型",
          required: true,
          options: [
            { value: "routine", label: "常规检查" },
            { value: "advanced", label: "高级检查" }
          ],
          validation: {
            required: { value: true, message: "请选择检查类型" }
          },
          visible: true
        }
      ]
    }
  ]
};