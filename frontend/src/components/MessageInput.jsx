import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatstore";
import { ImagePlus, Loader, SendHorizontal, X } from "lucide-react";
import toast from "react-hot-toast";

const MAX_IMAGE_SIZE_MB = 5;

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [btnLoading, setbtnLoading] = useState(false);
  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const { emitStopTyping, emitTyping, sendMessage } = useChatStore();

  useEffect(() => {
    const input = textInputRef.current;
    if (!input) return;

    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 104)}px`;
  }, [text]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
      toast.error(`Image must be smaller than ${MAX_IMAGE_SIZE_MB}MB`);
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    emitTyping();

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      emitStopTyping();
    }, 900);
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;

    try {
      setbtnLoading(true);

      await sendMessage({
        text: text.trim(),
        image: imagePreview,
      });

      setText("");
      emitStopTyping();
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      setTimeout(() => {
        textInputRef.current?.focus();
      }, 100);
    } catch {
      setTimeout(() => {
        textInputRef.current?.focus();
      }, 100);
    } finally {
      setbtnLoading(false);
    }
  };

  const handleTextKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  return (
    <div className="sticky bottom-0 z-10 w-full flex-shrink-0 border-t border-base-300/60 bg-base-100/90 px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-xl supports-[backdrop-filter]:bg-base-100/75 sm:p-3 sm:pb-3">
      {imagePreview && (
        <div className="mb-2 flex items-center gap-2 px-1">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="h-20 w-20 rounded-xl border border-base-300 object-cover"
            />
            <button
              onClick={removeImage}
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-base-300"
              type="button"
            >
              <X className="size-3" />
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSendMessage}
        className="flex items-end gap-1.5 sm:gap-2"
      >
        <div className="flex min-w-0 flex-1 items-end gap-1 rounded-[1.6rem] border border-base-300/70 bg-base-200/70 px-1.5 py-1 shadow-inner focus-within:border-primary focus-within:bg-base-100 sm:gap-2 sm:px-2">
          <button
            type="button"
            className={`btn btn-ghost btn-circle min-h-10 w-10 flex-shrink-0 rounded-full ${
              imagePreview ? "text-success" : "text-base-content/45"
            }`}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach image"
          >
            <ImagePlus className="size-5" />
          </button>

          <textarea
            ref={textInputRef}
            className="max-h-28 min-h-10 w-full resize-none bg-transparent px-1 py-2.5 text-[15px] leading-5 outline-none placeholder:text-base-content/45 sm:text-sm"
            placeholder="Message"
            rows={1}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleTextKeyDown}
          />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageChange}
          />
        </div>

        {btnLoading ? (
          <button type="button" className="btn btn-primary btn-circle min-h-11 w-11 flex-shrink-0 rounded-full" disabled aria-label="Sending">
            <Loader className="size-5 animate-spin" />
          </button>
        ) : (
          <button
            type="submit"
            className="btn btn-primary btn-circle min-h-11 w-11 flex-shrink-0 rounded-full"
            disabled={!text.trim() && !imagePreview}
            aria-label="Send message"
          >
            <SendHorizontal className="size-5" />
          </button>
        )}
      </form>
    </div>
  );
};
export default MessageInput;
