"use client";

import { useState } from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { type LlmService, planLlmOpen } from "@/lib/markdown-export";

const CUSTOM = "custom";

const PRESETS = [
  { value: "summarize", label: "요약해줘", prompt: "다음 글을 요약해줘." },
  { value: "translate", label: "한국어로 번역해줘", prompt: "다음 글을 한국어로 번역해줘." },
  { value: "explain", label: "쉽게 설명해줘", prompt: "다음 글을 쉽게 설명해줘." },
];

const SERVICES: { id: LlmService; name: string }[] = [
  { id: "chatgpt", name: "ChatGPT" },
  { id: "claude", name: "Claude" },
];

export function SendToLlm({ markdown }: { markdown: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [customInvalid, setCustomInvalid] = useState(false);

  const prompt =
    selected === CUSTOM
      ? custom.trim()
      : (PRESETS.find((p) => p.value === selected)?.prompt ?? "");

  async function open(service: { id: LlmService; name: string }) {
    if (selected === CUSTOM && !prompt) {
      setCustomInvalid(true);
      document.getElementById("custom-prompt")?.focus();
      return;
    }
    const plan = planLlmOpen(service.id, prompt, markdown);
    if (!plan.fallback) {
      window.open(plan.url, "_blank", "noopener");
      toast.success(`${service.name}를 새 탭에서 열었어요`, {
        description: prompt
          ? "프롬프트와 본문이 입력창에 채워져 있어요."
          : "본문이 입력창에 채워져 있어요.",
      });
      return;
    }
    // Copy before opening: the new tab takes focus, and Chrome refuses
    // clipboard writes from an unfocused page. The click's activation
    // still covers window.open after this await.
    await navigator.clipboard.writeText(markdown);
    window.open(plan.url, "_blank", "noopener");
    toast.success("본문을 클립보드에 복사했어요", {
      description: `글이 길어서 ${service.name} 새 탭에는 ${prompt ? "프롬프트만 넣었어요" : "빈 입력창을 열었어요"}. 입력창에 붙여넣기(Ctrl+V) 하세요.`,
      duration: 6000,
    });
  }

  return (
    <div className="flex flex-col gap-3 border-b bg-muted/50 px-3.5 py-4 sm:px-5">
      <div className="text-[13px] font-medium">
        프롬프트{" "}
        <span className="font-normal text-muted-foreground">
          · 선택하면 본문 앞에 붙여서 보냅니다
        </span>
      </div>
      <ToggleGroup
        aria-label="프롬프트"
        spacing={1.5}
        className="w-full flex-wrap"
        value={selected ? [selected] : []}
        onValueChange={(value) => {
          setSelected(value[0] ?? null);
          setCustomInvalid(false);
        }}
      >
        {[...PRESETS, { value: CUSTOM, label: "직접 입력" }].map((chip) => (
          <ToggleGroupItem
            key={chip.value}
            value={chip.value}
            variant="outline"
            size="sm"
            className="rounded-full bg-background px-3 text-[13px] font-normal aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {chip.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {selected === CUSTOM && (
        <Input
          id="custom-prompt"
          autoFocus
          aria-label="직접 입력한 프롬프트"
          placeholder="예: 핵심 주장 3개와 반론을 정리해줘"
          aria-invalid={customInvalid || undefined}
          value={custom}
          onChange={(e) => {
            setCustom(e.target.value);
            setCustomInvalid(false);
          }}
        />
      )}
      <div className="truncate font-mono text-xs text-muted-foreground">
        {prompt ? `“${prompt}” + 본문을 보냅니다` : "본문만 보냅니다"}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        {SERVICES.map((service) => (
          <Button key={service.id} className="sm:flex-1" onClick={() => void open(service)}>
            {service.name}로 열기
            <ArrowUpRightIcon data-icon="inline-end" />
          </Button>
        ))}
      </div>
    </div>
  );
}
