import { Component, Input, ViewChild, ViewContainerRef, OnInit } from "@angular/core";
import { loadRemoteModule } from "@softarc/native-federation-runtime";

@Component({
  standalone: true,
  selector: "app-remote-outlet",
  template: `
    @if (error) {
      <div class="err">Failed: {{ error }}</div>
    } @else {
      <ng-container #anchor></ng-container>
    }
  `,
  styles: [`.err { padding:16px;background:#fef2f2;color:#991b1b;border:1px solid #fca5a5;border-radius:8px; }`],
})
export class RemoteOutlet implements OnInit {
  @Input() remoteName!: string;
  @Input() moduleName!: string;
  @ViewChild("anchor", { read: ViewContainerRef, static: false }) anchor!: ViewContainerRef;
  error: string | null = null;

  async ngOnInit() {
    try {
      const mod: any = await loadRemoteModule(this.remoteName, this.moduleName);
      const Comp = mod.default || mod[Object.keys(mod).find(k => !k.startsWith("\u0275") && !k.startsWith("_")) || Object.keys(mod)[0]];
      if (!Comp) throw new Error("No component found in: " + JSON.stringify(Object.keys(mod)));
      this.anchor.createComponent(Comp);
    } catch (e: any) {
      this.error = e.message || String(e);
      console.error("RemoteOutlet error:", e);
    }
  }
}
