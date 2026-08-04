import { useRef, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkflow } from "@/lib/workflow-store";

export function UploadExcelButton({
  variant = "default",
  size = "default",
  className,
  children,
}: {
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm";
  className?: string;
  children?: ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { uploadRecipients } = useWorkflow();
  const navigate = useNavigate();

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const { campaign, added } = uploadRecipients(file.name);
          toast.success(`Imported ${added} recipients`, {
            description: `Campaign "${campaign.name}" is ready to generate emails.`,
          });
          navigate({ to: "/recipients" });
        }}
      />
      <Button
        variant={variant}
        size={size}
        className={className ?? "rounded-lg"}
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="size-4" />
        {children ?? "Upload Excel"}
      </Button>
    </>
  );
}
