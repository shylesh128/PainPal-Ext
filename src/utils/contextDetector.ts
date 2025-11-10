/**
 * Detects context and purpose of elements for better test descriptions
 */

export interface ElementContext {
  type: string;
  description: string;
  formName?: string;
  purpose?: string;
}

export class ContextDetector {
  detectContext(element: Element): ElementContext {
    // Check if element is in a form
    const form = element.closest("form");
    const formName = form?.getAttribute("name") || form?.getAttribute("id") || undefined;

    // Detect login forms
    if (this.isLoginForm(element, form)) {
      return {
        type: "login-form",
        description: "Login form field",
        formName: formName || "Login",
        purpose: this.getLoginFieldPurpose(element),
      };
    }

    // Detect signup/registration forms
    if (this.isSignupForm(element, form)) {
      return {
        type: "signup-form",
        description: "Sign up form field",
        formName: formName || "Sign Up",
        purpose: this.getSignupFieldPurpose(element),
      };
    }

    // Detect search
    if (this.isSearchElement(element)) {
      return {
        type: "search",
        description: "Search field",
        purpose: "Search input",
      };
    }

    // Detect buttons by purpose
    const buttonPurpose = this.getButtonPurpose(element);
    if (buttonPurpose) {
      return {
        type: "button",
        description: buttonPurpose.description,
        purpose: buttonPurpose.action,
      };
    }

    // Detect form fields
    if (element.tagName === "INPUT" || element.tagName === "TEXTAREA") {
      const label = this.getFieldLabel(element);
      return {
        type: "form-field",
        description: label || "Input field",
        formName,
      };
    }

    // Detect select/dropdown
    if (element.tagName === "SELECT") {
      const label = this.getFieldLabel(element);
      return {
        type: "dropdown",
        description: label || "Dropdown",
        formName,
      };
    }

    // Detect links
    if (element.tagName === "A") {
      const href = element.getAttribute("href");
      const text = element.textContent?.trim();
      return {
        type: "link",
        description: text || "Link",
        purpose: href ? `Navigate to ${href}` : undefined,
      };
    }

    // Default
    const text = element.textContent?.trim().substring(0, 30);
    return {
      type: element.tagName.toLowerCase(),
      description: text || element.tagName,
    };
  }

  private isLoginForm(element: Element, form: Element | null): boolean {
    if (!form) return false;

    const formText = (form.textContent || "").toLowerCase();
    const formAttrs = this.getElementAttributes(form).join(" ").toLowerCase();
    const elementAttrs = this.getElementAttributes(element).join(" ").toLowerCase();

    const loginKeywords = [
      "login",
      "log in",
      "sign in",
      "signin",
      "log-in",
      "authentication",
      "auth",
    ];

    return loginKeywords.some(
      (keyword) =>
        formText.includes(keyword) ||
        formAttrs.includes(keyword) ||
        elementAttrs.includes(keyword)
    );
  }

  private isSignupForm(element: Element, form: Element | null): boolean {
    if (!form) return false;

    const formText = (form.textContent || "").toLowerCase();
    const formAttrs = this.getElementAttributes(form).join(" ").toLowerCase();

    const signupKeywords = [
      "signup",
      "sign up",
      "register",
      "registration",
      "create account",
      "join",
    ];

    return signupKeywords.some(
      (keyword) => formText.includes(keyword) || formAttrs.includes(keyword)
    );
  }

  private getLoginFieldPurpose(element: Element): string {
    const attrs = this.getElementAttributes(element).join(" ").toLowerCase();
    const type = (element as HTMLInputElement).type?.toLowerCase();

    if (attrs.includes("username") || attrs.includes("user")) {
      return "Username";
    }
    if (attrs.includes("email")) {
      return "Email";
    }
    if (type === "password" || attrs.includes("password")) {
      return "Password";
    }
    if (attrs.includes("remember")) {
      return "Remember me";
    }

    return "Login field";
  }

  private getSignupFieldPurpose(element: Element): string {
    const attrs = this.getElementAttributes(element).join(" ").toLowerCase();
    const type = (element as HTMLInputElement).type?.toLowerCase();

    if (attrs.includes("firstname") || attrs.includes("first-name")) {
      return "First name";
    }
    if (attrs.includes("lastname") || attrs.includes("last-name")) {
      return "Last name";
    }
    if (attrs.includes("email")) {
      return "Email";
    }
    if (type === "password" || attrs.includes("password")) {
      if (attrs.includes("confirm")) {
        return "Confirm password";
      }
      return "Password";
    }
    if (attrs.includes("phone") || attrs.includes("mobile")) {
      return "Phone number";
    }

    return "Sign up field";
  }

  private isSearchElement(element: Element): boolean {
    const attrs = this.getElementAttributes(element).join(" ").toLowerCase();
    const searchKeywords = ["search", "query", "q", "find"];

    return searchKeywords.some((keyword) => attrs.includes(keyword));
  }

  private getButtonPurpose(element: Element): { description: string; action: string } | null {
    if (element.tagName !== "BUTTON" && !element.getAttribute("role")?.includes("button")) {
      return null;
    }

    const text = element.textContent?.toLowerCase().trim() || "";
    const attrs = this.getElementAttributes(element).join(" ").toLowerCase();
    const combined = `${text} ${attrs}`;

    // Submit buttons
    if (
      combined.includes("submit") ||
      combined.includes("send") ||
      combined.includes("continue")
    ) {
      return { description: "Submit button", action: "Submit" };
    }

    // Login/Auth buttons
    if (combined.includes("login") || combined.includes("sign in")) {
      return { description: "Login button", action: "Login" };
    }

    if (combined.includes("sign up") || combined.includes("register")) {
      return { description: "Sign up button", action: "Sign up" };
    }

    // Navigation buttons
    if (combined.includes("next") || combined.includes("forward")) {
      return { description: "Next button", action: "Next" };
    }

    if (combined.includes("back") || combined.includes("previous")) {
      return { description: "Back button", action: "Back" };
    }

    // Action buttons
    if (combined.includes("save")) {
      return { description: "Save button", action: "Save" };
    }

    if (combined.includes("cancel")) {
      return { description: "Cancel button", action: "Cancel" };
    }

    if (combined.includes("delete") || combined.includes("remove")) {
      return { description: "Delete button", action: "Delete" };
    }

    if (combined.includes("add") || combined.includes("create")) {
      return { description: "Add button", action: "Add" };
    }

    if (combined.includes("search")) {
      return { description: "Search button", action: "Search" };
    }

    // Default
    return {
      description: text || "Button",
      action: text || "Click button",
    };
  }

  private getFieldLabel(element: Element): string | null {
    const id = element.getAttribute("id");
    
    // Try to find associated label
    if (id) {
      const label = document.querySelector(`label[for="${id}"]`);
      if (label?.textContent) {
        return label.textContent.trim();
      }
    }

    // Check if wrapped in label
    const parentLabel = element.closest("label");
    if (parentLabel?.textContent) {
      return parentLabel.textContent.trim();
    }

    // Check aria-label
    const ariaLabel = element.getAttribute("aria-label");
    if (ariaLabel) {
      return ariaLabel;
    }

    // Check placeholder
    const placeholder = element.getAttribute("placeholder");
    if (placeholder) {
      return placeholder;
    }

    // Check name attribute
    const name = element.getAttribute("name");
    if (name) {
      return this.humanizeName(name);
    }

    return null;
  }

  private humanizeName(name: string): string {
    return name
      .replace(/[-_]/g, " ")
      .replace(/([A-Z])/g, " $1")
      .trim()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  private getElementAttributes(element: Element): string[] {
    const attrs: string[] = [];
    const attrNames = ["id", "name", "class", "type", "placeholder", "aria-label", "role"];

    attrNames.forEach((name) => {
      const value = element.getAttribute(name);
      if (value) {
        attrs.push(value);
      }
    });

    return attrs;
  }

  getShortDescription(context: ElementContext): string {
    if (context.purpose) {
      return context.purpose;
    }
    if (context.formName && context.formName !== context.description) {
      return `${context.formName}: ${context.description}`;
    }
    return context.description;
  }
}

