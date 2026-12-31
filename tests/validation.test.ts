import { test } from "node:test";
import assert from "node:assert/strict";
import { emailField, passwordField, localReturnPath, validSlug, registerSchema, inquirySchema } from "../src/lib/validation";
import { parseSpecs } from "../src/lib/content-client";
import { publicPath } from "../src/lib/constants";

test("邮箱格式验证与归一化", () => {
  assert.equal(emailField.parse("  Buyer@Example.COM  "), "buyer@example.com");
  assert.equal(emailField.safeParse("invalid-email").success, false);
});
test("密码长度与 bcrypt 字节上限", () => {
  assert.equal(passwordField.safeParse("Strong-local-2026!").success, true);
  for (const value of ["short", "a".repeat(65), "密".repeat(25)]) assert.equal(passwordField.safeParse(value).success, false);
});
test("登录回跳地址限于允许的站内路径", () => {
  for (const value of ["/portal", "/portal/inquiries/a", "/contact?product=PU-80"]) assert.equal(localReturnPath(value), value);
  for (const value of ["//example.com", "https://example.com", "/admin", "/portal\\evil", "/portal\r\nX:1", null]) assert.equal(localReturnPath(value), "/portal");
});
test("内容网址标识格式", () => {
  assert.equal(validSlug("air-booster-sy220"), true);
  for (const value of ["../etc", "Upper", "产品", "-air", "a".repeat(101)]) assert.equal(validSlug(value), false);
});
test("注册与咨询均需有效联系信息及同意字段", () => {
  const contact={name:"测试客户",company:"本地验收公司",email:"buyer@example.com",phone:"13800000000",consent:"on"};
  assert.equal(registerSchema.safeParse({...contact,password:"Strong-local-2026!"}).success,true);
  assert.equal(registerSchema.safeParse({...contact,consent:"",password:"Strong-local-2026!"}).success,false);
  const inquiry={...contact,subject:"阀门测试台",product:"PU-80",medium:"水",pressure:"80 bar",description:"用于本地验收的完整工况需求说明"};
  assert.equal(inquirySchema.safeParse(inquiry).success,true);
  assert.equal(inquirySchema.safeParse({...inquiry,description:"短"}).success,false);
});
test("参数表容错与内容路由映射", () => {
  assert.deepEqual(parseSpecs('{"bad":1}'),[]);
  assert.deepEqual(parseSpecs('bad json'),[]);
  assert.deepEqual(parseSpecs('[{"label":"介质","value":"水"},null,{"label":1,"value":"x"}]'),[{label:"介质",value:"水"}]);
  assert.equal(publicPath("PRODUCT","pu-80"),"/products/pu-80");
  assert.equal(publicPath("ARTICLE","guide"),"/resources/guide");
});
