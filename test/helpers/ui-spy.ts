import type { ExtensionTheme, ExtensionUIContext } from "@oh-my-pi/pi-coding-agent";

export class UISpy implements Pick<ExtensionUIContext, "setStatus" | "notify"> {
  messages: object[] = [];
  theme: Pick<ExtensionTheme, "fg"> = { fg: (color, text) => `<${color}>${text}</${color}>` };

  setStatus(key: string, text: string | undefined): void {
    this.messages.push({ setStatus: [key, text] });
  }

  notify(message: string, type?: "info" | "warning" | "error"): void {
    this.messages.push({ notify: [message, type] });
  }
}
