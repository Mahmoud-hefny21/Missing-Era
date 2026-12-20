import { Eye, EyeOff } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";

export function PasswordInput(props: ComponentProps<"input">) {
  const input = useRef<HTMLInputElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const form = input.current?.form;
    const hide = () => setVisible(false);
    form?.addEventListener("submit", hide);
    form?.addEventListener("reset", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      form?.removeEventListener("submit", hide);
      form?.removeEventListener("reset", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);
  const Icon = visible ? EyeOff : Eye;
  const action = visible ? "Hide" : "Show";
  return (
    <div className="relative">
      <input
        {...props}
        ref={input}
        data-password
        type={visible ? "text" : "password"}
        spellCheck={false}
        autoCapitalize="none"
        autoCorrect="off"
        className="pe-12 [&::-ms-reveal]:hidden"
      />
      <button
        type="button"
        aria-controls={props.id}
        aria-label={
          action + " " + props["aria-label"]?.toLowerCase().split(" (")[0]
        }
        title={action + " password"}
        className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-xl text-muted hover:text-brand focus-visible:text-brand"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setVisible((current) => !current)}
      >
        <Icon aria-hidden="true" size={19} />
      </button>
    </div>
  );
}
