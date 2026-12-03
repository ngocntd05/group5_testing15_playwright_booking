import { BasePage } from "../BasePage";

export class LoginPage extends BasePage {
  // Nút "Đăng nhập" nằm trong dropdown avatar, mặc định ẩn (offsetParent null) - phải mở dropdown avatar trước
  private avatarMenuToggle = this.page.locator(
    "xpath=//button[.//img[contains(@class,'h-10')]]",
  );
  private openLoginButton = this.page
    .getByRole("button", { name: "Đăng nhập", exact: true })
    .first();
  private modal = this.page
    .locator(".ant-modal-content")
    .filter({ hasText: "Mật khẩu" });
  private emailInput = this.modal.locator("#email");
  private passwordInput = this.modal.locator("#password");
  private submitButton = this.modal.getByRole("button", {
    name: "Đăng nhập",
    exact: true,
  });

  async open() {
    await this.click(this.avatarMenuToggle);
    await this.click(this.openLoginButton);
  }

  async login(email: string, password: string) {
    await this.inputText(this.emailInput, email);
    await this.inputText(this.passwordInput, password);
    await this.click(this.submitButton);
  }
}
