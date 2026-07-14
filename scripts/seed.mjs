// 种子脚本：通过 Better Auth sign-up API 创建管理员账号
// 用法: ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=mypassword node scripts/seed.mjs

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;
const baseUrl = process.env.ADMIN_URL || "http://localhost:3002";

if (!email || !password) {
  console.error("用法: ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=mypassword node scripts/seed.mjs");
  process.exit(1);
}

const res = await fetch(`${baseUrl}/api/auth/sign-up/email`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password, name: email.split("@")[0] }),
});

const data = await res.json();

if (res.ok && data.token) {
  console.log(`管理员 ${email} 创建成功`);
  console.log(`ID: ${data.user.id}`);
} else {
  console.error("创建失败:", JSON.stringify(data));
  process.exit(1);
}
