import { z } from "zod";

export const emailField = z.string().trim().pipe(z.email("请输入有效的电子邮箱").max(200)).transform(v => v.toLowerCase());
export const passwordField = z.string().min(12, "密码至少 12 位").max(64, "密码最多 64 位").refine(v => Buffer.byteLength(v, "utf8") <= 72, "密码的 UTF-8 长度不可超过 72 字节");
export const registerSchema = z.object({
  name: z.string().trim().min(2, "请填写至少 2 个字的联系人姓名").max(60),
  company: z.string().trim().min(2, "请填写公司名称").max(150),
  email: emailField,
  phone: z.string().trim().min(6, "请填写联系电话").max(30),
  password: passwordField,
  consent: z.literal("on", { error: "请阅读并同意隐私政策与服务条款" })
});
export const inquirySchema = z.object({
  name: z.string().trim().min(2, "请填写联系人姓名").max(60),
  company: z.string().trim().min(2, "请填写公司名称").max(150),
  email: emailField,
  phone: z.string().trim().min(6, "请填写有效的联系电话").max(30),
  subject: z.string().trim().min(2, "请填写咨询主题").max(160),
  product: z.string().trim().max(200),
  medium: z.string().trim().max(100),
  pressure: z.string().trim().max(100),
  description: z.string().trim().min(10, "请至少填写 10 个字，描述您的工况和需求").max(8000),
  consent: z.literal("on", { error: "请同意为本次咨询使用您的联系信息" })
});
export function localReturnPath(value: unknown) { return typeof value === "string" && /^\/(portal|contact)(\/|\?|$)/.test(value) && !value.includes("\\") && !/[\r\n]/.test(value) ? value : "/portal"; }
export function validSlug(value: string) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 100; }
