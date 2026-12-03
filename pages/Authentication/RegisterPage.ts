import { BasePage } from "../BasePage";
import { AccountData } from "../../types/Authentication";

export class RegisterPage extends BasePage {
  // Nút "Đăng ký" nằm trong dropdown avatar, mặc định ẩn (offsetParent null) - phải mở dropdown avatar trước
  private avatarMenuToggle = this.page.locator(
    "xpath=//button[.//img[contains(@class,'h-10')]]",
  );
  private openRegisterButton = this.page
    .getByRole("button", { name: "Đăng ký", exact: true })
    .first();
  private modal = this.page
    .locator(".ant-modal-content")
    .filter({ hasText: "Đăng ký tài khoản" });
  private nameInput = this.modal.locator("#name");
  private emailInput = this.modal.locator("#email");
  private passwordInput = this.modal.locator("#password");
  private phoneInput = this.modal.locator("#phone");
  private birthdayInput = this.modal.locator("#birthday");
  private genderSelect = this.modal.locator(".ant-select-selector");
  private submitButton = this.modal
    .locator('button[type="submit"]')
    .filter({ hasText: "Đăng ký" });

  async open() {
    await this.click(this.avatarMenuToggle);
    await this.click(this.openRegisterButton);
  }

  async register(account: AccountData) {
    await this.inputText(this.nameInput, account.name);
    await this.inputText(this.emailInput, account.email);
    await this.inputText(this.passwordInput, account.password);
    await this.inputText(this.phoneInput, account.phone);
    await this.selectGender("Nam");
    await this.selectBirthdayToday();
    await this.click(this.submitButton);

    // Modal antd để lại overlay chặn click sau khi đăng ký dù đã "đóng" về mặt hiển thị -
    // reload trang để có state sạch, đáng tin cậy hơn là cố đóng modal thủ công
    await this.page.getByText("Đăng ký thành công").waitFor({ state: "visible" }).catch(() => {});
    await this.page.reload();
    await this.page.waitForLoadState("networkidle").catch(() => {});
  }

  async selectGender(gender: "Nam" | "Nữ") {
    await this.click(this.genderSelect);
    await this.click(
      this.page.locator(".ant-select-item-option").filter({ hasText: gender }),
    );
  }

  async selectBirthdayToday() {
    await this.click(this.birthdayInput);
    await this.click(this.page.getByText("Hôm nay", { exact: true }));
  }
}
