import { forwardRef, useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatstore";
import { ImagePlus, Loader, SendHorizontal, X } from "lucide-react";
import toast from "react-hot-toast";

const MAX_IMAGE_SIZE_MB = 5;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const MessageInput = forwardRef((_, forwardedInputRef) => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [btnLoading, setbtnLoading] = useState(false);
  const fileInputRef = useRef(null);
  const fallbackInputRef = useRef(null);
  const textInputRef = forwardedInputRef || fallbackInputRef;
  const typingTimerRef = useRef(null);
  const { emitStopTyping, emitTyping, selectedUser, sendMessage } = useChatStore();

  useEffect(() => {
    return () => {
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    };
  }, [selectedUser?._id]);

  useEffect(() => {
    const input = textInputRef.current;
    if (!input) return;

    input.style.height = "auto";
    input.style.height = `${Math.min(input.scrollHeight, 104)}px`;
  }, [text, textInputRef]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      toast.error("Choose a JPEG, PNG, WebP, or GIF image");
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

    textInputRef.current?.focus({ preventScroll: true });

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

    } catch (error) {
      console.error("Failed to send message:", error);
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
    <div className="sticky bottom-0 z-10 w-full flex-shrink-0 border-t border-base-300/70 bg-base-100/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 sm:p-3">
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
              className="absolute -right-2 -top-2 flex size-7 items-center justify-center rounded-full bg-base-300 shadow-sm"
              type="button"
              aria-label="Remove attached image"
            >
              <X className="size-3.5" />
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
            rows={1}
            className="textarea textarea-bordered min-h-10 w-full resize-none rounded-xl text-sm leading-snug sm:min-h-11"
            placeholder="Type a message..."
            aria-label="Message"
            autoComplete="off"
            enterKeyHint="send"
            maxLength={4000}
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
            onPointerDown={(event) => event.preventDefault()}
            className="btn btn-primary btn-square min-h-10 w-10 flex-shrink-0 rounded-xl sm:min-h-11 sm:w-11"
            disabled={!text.trim() && !imagePreview}
            aria-label="Send message"
          >
            <SendHorizontal className="size-5" />
          </button>
        )}
      </form>
    </div>
  );
});

MessageInput.displayName = "MessageInput";
export default MessageInput;
