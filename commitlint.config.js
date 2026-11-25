/**
 * 提交信息规范：Conventional Commits
 * 格式：<type>(<scope>): <subject>，例如 feat: 新增登录
 */
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // 中文 subject 无大小写概念，关闭该项检查
    'subject-case': [0],
  },
};
