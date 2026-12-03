import { randomUUID } from "crypto";
import { AccountData } from "../types/Authentication";

// Sinh tài khoản ngẫu nhiên để đăng ký/đăng nhập, tương tự cách sinh dữ liệu UUID trong bộ test Selenium mẫu
export function generateRandomAccount(): AccountData {
  const uuid = randomUUID();
  return {
    name: "Playwright Tester",
    email: `pwtester_${uuid}@example.com`,
    password: "Password123",
    phone: "0900000000",
  };
}
