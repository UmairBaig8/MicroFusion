import { Component, Input, Output, EventEmitter } from "@angular/core";

@Component({
  standalone: true,
  selector: "lib-button",
  template: `<button
    [disabled]="disabled"
    [style.background]="bg()" [style.color]="fg()" [style.padding]="pad()"
    [style.fontSize.px]="fsize()" [style.borderRadius]="'var(--radius-sm)'"
    [style.fontFamily]="'var(--font-family)'" [style.fontWeight]="'600'"
    [style.border]="'none'" [style.transition]="'background 0.15s, color 0.15s'"
    [style.cursor]="disabled ? 'not-allowed' : 'pointer'" [style.opacity]="disabled ? 0.5 : 1"
    (click)="onClick.emit($event)"><ng-content /></button>`,
})
export class ButtonComponent {
  @Input() variant: "primary" | "secondary" | "danger" | "ghost" = "primary";
  @Input() size: "sm" | "md" | "lg" = "md";
  @Input() disabled = false;
  @Output() onClick = new EventEmitter<MouseEvent>();

  bg(): string { const m: Record<string,string> = { primary: "var(--color-primary)", secondary: "var(--color-border)", danger: "var(--color-danger)", ghost: "transparent" }; return m[this.variant]; }
  fg(): string { return this.variant === "secondary" ? "var(--color-text)" : this.variant === "ghost" ? "var(--color-primary)" : "#fff"; }
  pad(): string { const m: Record<string,string> = { sm: "4px 12px", lg: "12px 24px", md: "8px 16px" }; return m[this.size]; }
  fsize(): number { const m: Record<string,number> = { sm: 12, lg: 16, md: 14 }; return m[this.size]; }
}
