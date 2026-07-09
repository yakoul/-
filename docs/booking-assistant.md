# Edge 预约辅助边界

第一版包含网页侧任务管理和 Edge MV3 扩展：`edge-extension/booking-assistant/`。

## 状态

```ts
type BookingTaskStatus = "draft" | "ready" | "waiting_user" | "completed" | "blocked";
```

流转：
- `draft -> ready`：资料和官方入口已准备好。
- `ready -> waiting_user`：官方页面要求登录、验证码、实名、人脸、支付或风控处理。
- `ready/waiting_user -> completed`：用户完成必要步骤后，任务结束。
- `* -> blocked`：官方流程无法继续或风险过高。

## Edge 扩展

支持：
- 从扩展弹窗同步网页任务。
- 打开官方预约入口。
- 辅助填写手机号、邮箱、日期、人数等非敏感字段。
- 在官方页面显示辅助结果或暂停原因。

不支持：
- 绕过验证码。
- 代替实名、人脸或登录。
- 自动支付。
- 绕过官方限制或风控。
- 非授权批量抢票。

安装：
1. 打开 Edge 扩展管理页：`edge://extensions/`。
2. 开启“开发人员模式”。
3. 点击“加载解压缩的扩展”。
4. 选择 `D:\旅行安排助手\edge-extension\booking-assistant`。
5. 点击扩展图标，先保存本地资料，再点“同步网页”。

当前接口：

```http
GET /api/booking/tasks
```

返回本地任务：

```ts
{
  results: BookingTask[];
}
```
