import { test } from "node:test";
import assert from "node:assert/strict";
import { load } from "../scripts/html";

test("迁移解析器选择、清理与文本提取", () => {
  const $=load('<main><div id="detail"><p>介质&nbsp;水<br>压力 80 bar</p><script>bad()</script></div><ul class="cases"><li><p>摘要</p>产品型号：PU-80</li></ul></main>');
  assert.equal($("#detail p").length,1);
  const detail=$("#detail");detail.find("script").remove();detail.find("br").replaceWith("\n");
  assert.equal(detail.text(),"介质 水\n压力 80 bar");
  const li=$("li");assert.equal(li.clone().children("p").remove().end().text(),"产品型号：PU-80");
  assert.equal(li.find("p").text(),"摘要");
});
