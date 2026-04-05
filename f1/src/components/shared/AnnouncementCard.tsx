import { Building2, Bot } from "lucide-react";
import { useState } from "react";

interface AnnouncementCardProps {
  type: "company" | "ai";
  title: string;
  body: string;
  timestamp: string;
}

const AnnouncementCard = ({ type, title, body, timestamp }: AnnouncementCardProps) => {
  const [read, setRead] = useState(false);
  const isCompany = type === "company";

  return (
    <div
      className={`rounded-lg border-l-4 bg-card p-4 transition-opacity cursor-pointer ${
        isCompany ? "border-l-warning" : "border-l-primary"
      } ${read ? "opacity-50" : ""}`}
      onClick={() => setRead(!read)}
    >
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 p-1.5 rounded ${isCompany ? "bg-warning/20" : "bg-primary/20"}`}>
          {isCompany ? (
            <Building2 className="w-4 h-4 text-warning" />
          ) : (
            <Bot className="w-4 h-4 text-primary" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-foreground">{title}</h4>
            <span className="text-xs text-muted-foreground">{timestamp}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{body}</p>
          <button
            className="text-xs text-primary mt-2 hover:underline"
            onClick={(e) => {
              e.stopPropagation();
              setRead(!read);
            }}
          >
            {read ? "Mark as Unread" : "Mark as Read"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementCard;
